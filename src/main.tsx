import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDownToLine, ArrowRight, Check, ChevronLeft, ChevronRight, ImagePlus, Plus, Trash2, Share2, Sparkles } from 'lucide-react';
import '@fontsource/amiri/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/allura/400.css';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';
import './style.css';
import { loadFonts, paginate, paginateMessages, sample, templates } from './renderer';
import { drawStory, loadStoryAssets } from './art';
import { STATIONERY_CHAT_HEIGHT } from './stationery';
import type { StoryPage, Template } from './renderer';

function Story({ template, page, index, count, phone, portrait, thumbnail = false }: {template: Template; page: StoryPage; index: number; count: number; phone: boolean; portrait?: HTMLImageElement; thumbnail?: boolean}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (ref.current) drawStory(ref.current, template, page, index, count, phone, portrait); }, [template, page, index, count, phone, portrait]);
  return <canvas ref={ref} className={thumbnail ? 'thumbnail' : 'story'} aria-label={`${template.name}, story ${index + 1} of ${count}`} role="img" />;
}
function App() {
  const [messages, setMessages] = useState([{ id: 1, text: '', outgoing: false }]);
  const nextMessageId = useRef(2);
  const text = messages.map(message => message.text).join('\n').trim();
  const [selected, setSelected] = useState(templates.length - 1);
  const [ready, setReady] = useState(false);
  const [phone, setPhone] = useState(true);
  const [portrait, setPortrait] = useState<HTMLImageElement>();
  const [showPortrait, setShowPortrait] = useState(true);
  const [pageIndex, setPageIndex] = useState(0);
  const [mobileView, setMobileView] = useState<'messages' | 'design' | 'preview'>('messages');
  const mobileNavigation = useRef<HTMLElement>(null);
  function changeMobileView(view: typeof mobileView) {
    setMobileView(view);
    requestAnimationFrame(() => mobileNavigation.current?.scrollIntoView({ block: 'start' }));
  }
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const [sharing, setSharing] = useState(false);
  const [canShareImages] = useState(() => {
    try { return window.isSecureContext && !!navigator.share && !!navigator.canShare?.({ files: [new File([''], 'story.png', { type: 'image/png' })] }); }
    catch { return false; }
  });
  useEffect(() => { Promise.all([loadFonts(), loadStoryAssets()]).then(() => setReady(true)).catch(() => setError('Fonts could not load. Please refresh and try again.')); const image = new Image(); image.onload = () => setPortrait(image); image.src = `${import.meta.env.BASE_URL}assets/teacher-portrait.jpg`; }, []);
  const pages = useMemo(() => ready ? paginateMessages(messages, templates[selected].id === 'pink-whatsapp' ? STATIONERY_CHAT_HEIGHT : 760) : [], [ready, messages, selected]);
  const thumbnailPage = useMemo(() => ready ? paginate(sample)[0] : undefined, [ready]);
  const current = Math.min(pageIndex, pages.length - 1);
  const activePortrait = showPortrait ? portrait : undefined;
  const shareSource = useMemo(() => ({ pages, current, selected, phone, portrait: activePortrait }), [pages, current, selected, phone, activePortrait]);
  const [preparedShare, setPreparedShare] = useState<{ source: typeof shareSource; file: File }>();
  useEffect(() => {
    if (!canShareImages || !ready || !text.trim()) return;
    let cancelled = false;
    // Prepare before the tap so the native share sheet retains user activation.
    const canvas = document.querySelector<HTMLCanvasElement>('canvas.story');
    canvas?.toBlob(blob => {
      if (!cancelled && blob) setPreparedShare({ source: shareSource, file: new File([blob], `Timaa-Al-Ghoul-${templates[selected].id}${pages.length > 1 ? `-${current + 1}` : ''}.png`, { type: 'image/png' }) });
    }, 'image/png');
    return () => { cancelled = true; };
  }, [canShareImages, ready, text, shareSource]);
  async function shareImage() {
    if (!preparedShare || preparedShare.source !== shareSource || sharing) return;
    setSharing(true); setError('');
    try {
      // Call directly from the click; no asynchronous work before navigator.share.
      await navigator.share({ files: [preparedShare.file] });
    } catch (cause) {
      if (!(cause instanceof DOMException && cause.name === 'AbortError')) setError('Could not open sharing. Please try again or use Download PNG.');
    } finally { setSharing(false); }
  }
  async function download() {
    if (!ready || !text.trim()) return;
    setDownloading(true); setError('');
    try {
      await loadFonts();
      for (let i = 0; i < pages.length; i++) {
        // Export the actual displayed bitmap for the visible page. This also avoids
        // browser rasterization rounding on fine decorative strokes when redrawn.
        const visible = i === current ? document.querySelector<HTMLCanvasElement>('canvas.story') : null;
        const canvas = visible ?? document.createElement('canvas');
        if (!visible) drawStory(canvas, templates[selected], pages[i], i, pages.length, phone, activePortrait);
        const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('PNG export failed')), 'image/png'));
        const url = URL.createObjectURL(blob); const link = document.createElement('a');
        link.href = url; link.download = `Timaa-Al-Ghoul-${templates[selected].id}${pages.length > 1 ? `-${i + 1}` : ''}.png`;
        document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
      }
    } catch { setError('Could not download the image. Please try again.'); }
    finally { setDownloading(false); }
  }
  function choosePortrait(file?: File) {
    if (!file) return;
    const url = URL.createObjectURL(file); const image = new Image();
    image.onload = () => { setPortrait(image); setShowPortrait(true); URL.revokeObjectURL(url); setError(''); };
    image.onerror = () => { URL.revokeObjectURL(url); setError('Please choose a supported JPG, PNG, or WebP photograph.'); };
    image.src = url;
  }
  return <div className="app-shell">
    <header className="flex items-center justify-between"><a className="brand" href="./"><span className="monogram">T<span>AG</span></span><span>Timaa Al Ghoul<small>MATHEMATICS TEACHER</small></span></a><span className="studio-tag"><span /> FEEDBACK STUDIO</span></header>
    <main>
      <div className="intro"><div className="eyebrow"><Sparkles size={14} /> A LITTLE APPRECIATION. BEAUTIFULLY SHARED.</div><h1>Kind words. <em>Beautiful stories.</em></h1><p>Turn meaningful feedback into something worth sharing.</p></div>
      <nav ref={mobileNavigation} className="mobile-navigation" aria-label="خطوات التصميم" dir="rtl">{[{ id: 'messages' as const, label: 'الرسائل' }, { id: 'design' as const, label: 'التصميم' }, { id: 'preview' as const, label: 'المعاينة والحفظ' }].map(view => <button key={view.id} type="button" aria-pressed={mobileView === view.id} onClick={() => changeMobileView(view.id)}>{view.label}</button>)}</nav>
      <div className="workspace" data-mobile-view={mobileView}>
        <section className="editor">
          <div className="messages-section">
          <div className="section-title"><span className="step">01</span><h2>محادثاتك</h2><span className="hint">عربي أو إنجليزي</span></div>
          <div className="messages-editor">{messages.map((message, index) => <div className="message-editor" key={message.id}>
            <div className="message-editor-heading"><label htmlFor={`feedback-${message.id}`} dir="rtl">رسالة {index + 1}</label>{messages.length > 1 && <button className="remove-message" aria-label={`Delete message ${index + 1}`} onClick={() => { setMessages(previous => previous.filter(item => item.id !== message.id)); setPageIndex(0); }}><Trash2 size={15}/><span>حذف</span></button>}</div>
            <div className="message-direction" role="group" aria-label={`Message ${index + 1} sender`} dir="rtl">{[{ outgoing: false, label: 'رسالة واردة' }, { outgoing: true, label: 'ردّي' }].map(option => <button key={String(option.outgoing)} type="button" aria-label={`${option.outgoing ? 'My reply' : 'Incoming'} ${index + 1}`} aria-pressed={message.outgoing === option.outgoing} onClick={() => { setMessages(previous => previous.map(item => item.id === message.id ? { ...item, outgoing: option.outgoing } : item)); setPageIndex(0); }}>{option.label}</button>)}</div>
            <textarea id={`feedback-${message.id}`} aria-label={index === 0 ? 'Feedback' : `Feedback ${index + 1}`} dir="auto" autoFocus={index > 0} value={message.text} onChange={e => { const value = e.target.value; setMessages(previous => previous.map(item => item.id === message.id ? { ...item, text: value } : item)); setPageIndex(0); }} placeholder={'اكتبي رسالة الفيدباك هنا…\nPaste their kind words here…'} />
          </div>)}</div>
          <div className="message-add-actions"><button className="add-message" aria-label="Add message" onClick={() => { const id = nextMessageId.current++; setMessages(previous => [...previous, { id, text: '', outgoing: false }]); }}><Plus size={17}/><span>إضافة رسالة</span><span className="add-message-caption">Add message</span></button><button className="add-message add-reply" aria-label="Add my reply" onClick={() => { const id = nextMessageId.current++; setMessages(previous => [...previous, { id, text: '', outgoing: true }]); }}><Plus size={17}/><span>إضافة ردّي</span></button></div>
          <div className="textarea-footer"><button className="text-button" onClick={() => { setMessages(previous => previous.map((message, index) => index === 0 ? { ...message, text: sample } : message)); setPageIndex(0); }}>Try an example <ArrowRight size={13}/></button><span>{text.length.toLocaleString()} characters</span></div>
          <button className="mobile-next" onClick={() => changeMobileView('design')}>اختيار التصميم <ArrowRight size={17}/></button>
          </div>
          <div className="design-section">
          <div className="section-title templates-title"><span className="step">02</span><h2>اختاري التمبلت</h2><span className="hint">{templates.length} تصميم</span></div>
          <div className="template-grid">{templates.map((template, i) => <button key={template.id} className={`template-option ${selected === i ? 'selected' : ''}`} onClick={() => { setSelected(i); setPageIndex(0); }} aria-pressed={selected === i} aria-label={template.name}>
            <div className="mini-card" style={{background: template.bg}}>{thumbnailPage && <Story template={template} page={thumbnailPage} index={0} count={1} phone={phone} portrait={activePortrait} thumbnail/>}{selected === i && <span className="selected-badge"><Check size={11}/></span>}</div><strong>{template.name}</strong><span>{template.mood}</span>
          </button>)}</div>
          <div className="options"><label><input type="checkbox" aria-label="Include phone number" checked={phone} onChange={e => setPhone(e.target.checked)}/> إظهار رقم الهاتف</label>{portrait && <label><input type="checkbox" aria-label="Include portrait" checked={showPortrait} onChange={e => setShowPortrait(e.target.checked)}/> <span>Include portrait</span></label>}<label className="portrait-upload"><ImagePlus size={17}/> {portrait ? 'تغيير الصورة' : 'إضافة صورتك'}<input type="file" aria-label="Teacher portrait" accept="image/jpeg,image/png,image/webp" onChange={e => choosePortrait(e.target.files?.[0])}/></label></div>
          <button className="mobile-next" onClick={() => changeMobileView('preview')}>معاينة وحفظ الصورة <ArrowRight size={17}/></button>
          </div>
          <div className="export-section">
          {canShareImages && <><button className="download-button share-button" onClick={shareImage} disabled={!text.trim() || preparedShare?.source !== shareSource || sharing || downloading}><Share2 size={18}/>{sharing ? 'Opening sharing…' : pages.length > 1 ? `Save / share Story ${current + 1}` : 'Save / share image'}<ArrowRight size={17}/></button><p className="save-note">On iPhone, choose “Save Image” to save to Photos.{pages.length > 1 && ' Save each Story using the preview arrows.'}</p></>}
          <button className={`download-button ${canShareImages ? 'secondary-download' : ''}`} onClick={download} disabled={!ready || !text.trim() || downloading || sharing}><ArrowDownToLine size={18}/>{downloading ? 'Preparing your stories…' : pages.length > 1 ? `Download ${pages.length} PNG images` : 'Download PNG'}<ArrowRight size={17}/></button>
          <div className="export-note">1080 × 1920 px <span>·</span> Full-quality PNG <span>·</span> Ready for Instagram</div>
          {pages.length > 1 && <p className="pagination-note">Your feedback continues across {pages.length} Stories. All text is included. Your browser may ask to allow multiple downloads.</p>}
          {error && <p role="alert" className="error">{error}</p>}
          </div>
        </section>
        <section className="preview-panel"><div className="preview-heading"><span className="eyebrow">YOUR STORY</span><span className="live-tag"><span/> Live preview</span></div><div className="preview-frame">{ready && pages[current] ? <Story template={templates[selected]} page={pages[current]} index={current} count={pages.length} phone={phone} portrait={activePortrait}/> : <div className="loading">Preparing your canvas…</div>}</div>
          <div className="preview-caption"><span>{templates[selected].name}</span><span>9:16 / INSTAGRAM STORY</span></div>
          {pages.length > 1 && <nav className="page-controls" aria-label="Story pages"><button aria-label="Previous story" disabled={current === 0} onClick={() => setPageIndex(current - 1)}><ChevronLeft size={18}/></button><span>Story {current + 1} of {pages.length}</span><button aria-label="Next story" disabled={current === pages.length - 1} onClick={() => setPageIndex(current + 1)}><ChevronRight size={18}/></button></nav>}
          {!text.trim() && <p className="sample-note">An example, until you add your own words.</p>}
        </section>
      </div>
    </main><footer><span>Made for Timaa. Inspired by her students.</span><span>Your words stay on your device.</span></footer>
  </div>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);

