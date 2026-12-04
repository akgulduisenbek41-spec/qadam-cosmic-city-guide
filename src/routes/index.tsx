import { createFileRoute, ClientOnly } from '@tanstack/react-router';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight, BarChart3, BatteryFull, Bell, BusFront, CarFront, ChevronRight, CloudSun, Gift, House, Layers, Map, MapPin, Navigation, ScanLine, Search, Signal, TriangleAlert, UserRound, Wifi } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { PLACES, type MapMode, type Place } from '@/components/qadam/map-data';
import cityAsset from '@/assets/cosmic-city.png.asset.json';
import earthAsset from '@/assets/cosmic-earth.png.asset.json';
import busAsset from '@/assets/city-bus.png.asset.json';
import taxiAsset from '@/assets/city-taxi.png.asset.json';
const CityMap = lazy(() => import('@/components/qadam/city-map'));
export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'QADAM — Қызылорда қаласының картасы' },
    { name: 'description', content: 'QADAM: Қызылорданың интерактивті 2D және 3D картасы, қала орындары және қалалық қызметтер.' },
    { property: 'og:title', content: 'QADAM — Жаңа қалаға бір қадам' },
    { property: 'og:description', content: 'Қызылорда қаласын QADAM интерактивті картасымен зерттеңіз.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});
function Brand() { return <div className="brand"><div className="brand-name"><span className="brand-q"><MapPin /></span><span className="brand-letters">ADAM</span></div><span className="brand-orbit" /><p className="brand-tagline">Жаңа қалаға — бір қадам</p></div>; }
type Panel = 'profile' | 'notifications' | 'navigator' | 'report' | 'cashback' | 'transport' | 'taxi' | 'requests' | 'scan' | null;
const titles = { profile: 'Менің профилім', notifications: 'Хабарламалар', navigator: 'Навигатор', report: 'Жол мәселесін хабарлау', cashback: 'Кэшбек', transport: 'Қоғамдық көлік', taxi: 'Такси бағасы', requests: 'Менің өтінімдерім', scan: 'QR сканер' };
function Index() {
  const [splash, setSplash] = useState(true);
  const [mode, setMode] = useState<MapMode>('2D');
  const [mapStyle, setMapStyle] = useState('neon');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [destination, setDestination] = useState<Place | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [feedback, setFeedback] = useState('');
  const [draft, setDraft] = useState('');
  const [photo, setPhoto] = useState('');
  const [reportText, setReportText] = useState('');
  const [reportType, setReportType] = useState('Жол шұңқыры');
  const [taxiDestination, setTaxiDestination] = useState('');
  const cameraRef = useRef<HTMLVideoElement>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  useEffect(() => { const timer = window.setTimeout(() => setSplash(false), 2600); return () => clearTimeout(timer); }, []);
  useEffect(() => { if (panel !== 'scan') { cameraStream?.getTracks().forEach(track => track.stop()); setCameraStream(null); } }, [panel]);
  useEffect(() => { if (cameraRef.current && cameraStream) { cameraRef.current.srcObject = cameraStream; } }, [cameraStream]);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);
  function openPanel(value: Panel) { setFeedback(''); setPanel(value); }
  function selectPlace(place: Place) { setDestination(place); setQuery(place.name); setSearchOpen(false); }
  const matches = PLACES.filter(place => place.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  function search() { if (matches[0]) selectPlace(matches[0]); else setSearchOpen(true); }
  async function camera() {
    try { const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); setCameraStream(stream); setFeedback('QR тану қызметі әлі қосылмаған.'); }
    catch { setFeedback('Камераға рұқсат беріңіз немесе басқа құрылғыны қолданыңыз.'); }
  }
  return <main className="phone-stage"><div className="qadam-phone">
    <img className="city-backdrop" src={cityAsset.url} alt="Ғарыш аясындағы футуристік қала" /><div className="city-scrim" />
    <div className="status-bar"><span>9:41</span><div className="status-icons"><Signal /><Wifi /><BatteryFull /></div></div>
    <header className="app-header"><Brand /><div className="header-actions"><Button variant="glass" className="profile-button" onClick={() => openPanel('profile')}><UserRound />Профиль</Button><Button variant="ghost" className="bell-button" size="icon" aria-label="Хабарламалар" onClick={() => openPanel('notifications')}><Bell /></Button></div></header>
    <section className="greeting"><div><h1>Қайырлы күн!</h1><p>Ақылды қалада<br />сіз бір қадам алдасыз ✨</p></div><div className="weather"><div className="weather-top"><CloudSun /><strong>+18°</strong></div><p>Қызылорда</p><small>Ауа райы · үлгі</small></div></section>
    <div className="search-area"><form className="search-box" onSubmit={event => { event.preventDefault(); search(); }}><Search /><input aria-label="Мекенжай немесе орын іздеу" placeholder="Мекенжай немесе орын іздеу..." value={query} onFocus={() => setSearchOpen(true)} onChange={event => { setQuery(event.target.value); setSearchOpen(true); }} /><Button variant="ghost" size="icon" type="submit" className="search-submit" aria-label="Іздеу"><Navigation /></Button></form>
      {searchOpen && <div className="search-results">{matches.map(place => <Button key={place.name} variant="glass" onClick={() => selectPlace(place)}><MapPin />{place.name}</Button>)}{matches.length === 0 && <p>Орын табылмады. Картадан нүктені таңдаңыз.</p>}<Button variant="ghost" size="sm" onClick={() => setSearchOpen(false)}>Жабу</Button></div>}
    </div>
    <section className="map-section" aria-label="Қала картасы"><ClientOnly fallback={<div className="map-surface" />}><Suspense fallback={<div className="map-surface" />}><CityMap mode={mode} mapStyle={mapStyle} destination={destination} onSelect={selectPlace} /></Suspense></ClientOnly><div className="map-toolbar"><div className="mode-switch">{(['2D', '3D'] as const).map(value => <Button variant="glass" className={mode === value ? 'active' : ''} key={value} aria-pressed={mode === value} onClick={() => setMode(value)}>{value}</Button>)}</div><label className="map-type"><Layers /><select aria-label="Карта түрі" value={mapStyle} onChange={event => setMapStyle(event.target.value)}><option value="neon">Карта түрі</option><option value="dark">Қараңғы</option><option value="light">Ашық</option></select></label></div></section>
    <section className="action-grid" aria-label="Қалалық қызметтер"><Button variant="action" onClick={() => openPanel('navigator')}><Navigation /><strong>Навигатор</strong><small>Дұрыс бағытты<br />таңдаңыз</small><span className="card-arrow"><ArrowRight /></span></Button><Button variant="action" onClick={() => openPanel('report')}><TriangleAlert /><strong>Жол мәселесін<br />хабарлау</strong><small>Фото жіберіп,<br />мәселені білдіріңіз</small><span className="card-arrow"><ArrowRight /></span></Button><Button variant="action" onClick={() => openPanel('cashback')}><Gift /><strong>Кэшбек алу</strong><small>Қалаға үлес қосып,<br />сыйлық алыңыз</small><span className="card-arrow"><ArrowRight /></span></Button></section>
    <section className="transport-grid"><article className="transport-card"><h2><BusFront />Қоғамдық көлік</h2><p>Қала бағыттары<br />мен аялдамалар</p><Button variant="neon" onClick={() => openPanel('transport')}>Қарау <ArrowRight /></Button><img src={busAsset.url} alt="Қалалық автобус" className="vehicle-art" /></article><article className="transport-card"><h2><CarFront />Такси бағасы</h2><p>Маршрут бойынша<br />бағалар</p><Button variant="neon" onClick={() => openPanel('taxi')}>Қарау <ArrowRight /></Button><img src={taxiAsset.url} alt="Такси" className="vehicle-art" /></article></section>
    <nav className="bottom-nav" aria-label="Негізгі мәзір"><Button variant="nav" className="active" aria-label="Басты бет" onClick={() => { setPanel(null); setQuery(''); setSearchOpen(false); }}><House />Басты бет</Button><Button variant="nav" onClick={() => { document.querySelector('.map-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); setSearchOpen(false); }}><Map />Карта</Button><Button variant="nav" className="nav-scan" aria-label="QR сканер" onClick={() => openPanel('scan')}><ScanLine /></Button><Button variant="nav" onClick={() => openPanel('requests')}><BarChart3 />Менің өтінімдерім</Button><Button variant="nav" onClick={() => openPanel('cashback')}><Gift />Кэшбек</Button></nav>
    {splash && <section className="splash" aria-label="QADAM таныстыру"><img src={earthAsset.url} alt="Ғарыштағы Жер көкжиегі" /><Brand /><Button variant="neon" className="splash-enter" onClick={() => setSplash(false)}>Қалаға қадам <ArrowRight /></Button><span className="splash-caption">ҚЫЗЫЛОРДА · QADAM</span></section>}
    <Dialog open={panel !== null} onOpenChange={open => { if (!open) setPanel(null); }}><DialogContent className="qadam-modal"><DialogTitle>{panel ? titles[panel] : ''}</DialogTitle><DialogDescription>{panel === 'report' ? 'Картадан орынды таңдап, мәселені сипаттаңыз.' : 'QADAM · Қызылорда'}</DialogDescription>
      {panel === 'profile' && <><div className="profile-avatar"><UserRound /></div><p>Қонақ профилі</p><p>Тіркелу қызметі әлі қосылмаған. Картаны тіркелмей пайдалана аласыз.</p></>}
      {panel === 'notifications' && <><Bell /><p>Жаңа хабарламалар жоқ.</p><p>Қала белгілері мен ауа райы — үлгі деректер.</p></>}
      {panel === 'navigator' && <><p>{destination ? `Таңдалған орын: ${destination.name}` : 'Қайда барғыңыз келеді?'}</p>{PLACES.map(place => <div className="modal-place" key={place.name}><Button variant="glass" onClick={() => { selectPlace(place); setPanel(null); }}><MapPin />{place.name}<ChevronRight /></Button></div>)}<p>Орынды картада көрсетеді. Қадамдық бағыттау әлі қосылмаған.</p></>}
      {panel === 'report' && <form className="modal-fields" onSubmit={event => { event.preventDefault(); if (!destination) { setFeedback('Алдымен картадан орынды таңдаңыз.'); return; } setDraft(`${reportType}: ${reportText}`); setFeedback('Жоба осы сессияда дайындалды. Қала қызметіне жіберілген жоқ.'); }}><label>Орын<input readOnly value={destination ? `${destination.name} (${destination.coordinates[1].toFixed(4)}, ${destination.coordinates[0].toFixed(4)})` : 'Картадан орынды таңдаңыз'} /></label>{!destination && <Button variant="glass" onClick={() => setPanel(null)} type="button">Картадан таңдау <MapPin /></Button>}<label>Мәселе түрі<select value={reportType} onChange={event => setReportType(event.target.value)}><option>Жол шұңқыры</option><option>Жол жабық</option><option>Жол жұмысы</option><option>Басқа мәселе</option></select></label><label>Сипаттама<textarea required value={reportText} onChange={event => setReportText(event.target.value)} placeholder="Мәселені сипаттаңыз…" /></label><label>Фото<input type="file" accept="image/*" onChange={event => { const file = event.target.files?.[0]; if (file) setPhoto(URL.createObjectURL(file)); }} /></label>{photo && <img className="photo-preview" src={photo} alt="Мәселенің фотосы" />}<Button variant="neon" type="submit">Жоба дайындау <ArrowRight /></Button></form>}
      {panel === 'requests' && <>{draft ? <><p>Осы сессиядағы жоба</p><p>{draft}</p><p>Қала қызметіне жіберілмеген.</p></> : <p>Әзірге өтінімдер жоқ.</p>}</>}
      {panel === 'cashback' && <><Gift size={42} /><p>Кэшбек қызметі әлі қосылмаған.</p><p>Нақты серіктестер мен сыйлықтар қосылған кезде осында пайда болады.</p></>}
      {panel === 'transport' && <><BusFront size={42} /><p>Нақты уақыттағы автобустар әлі қосылмаған. Картадағы көлік белгілері — үлгі деректер.</p><Button variant="neon" onClick={() => { selectPlace({ name: 'Аялдама · үлгі белгі', coordinates: [65.514, 44.854] }); setPanel(null); }}>Картадан қарау <MapPin /></Button></>}
      {panel === 'taxi' && <form className="modal-fields" onSubmit={event => { event.preventDefault(); setFeedback('Нақты бағаны алу үшін такси қызметін қосу қажет.'); }}><label>Бастапқы орын<input value="Қызылорда орталығы" readOnly /></label><label>Баратын орын<input required value={taxiDestination} onChange={event => setTaxiDestination(event.target.value)} placeholder="Мекенжай" /></label><Button variant="neon" type="submit">Бағаны тексеру <ArrowRight /></Button></form>}
      {panel === 'scan' && <>{cameraStream ? <video ref={cameraRef} autoPlay playsInline muted className="photo-preview" /> : <><ScanLine size={45} /><Button variant="neon" onClick={() => void camera()}>Камераны ашу</Button></>}</>}
      {feedback && <p className="feedback" role="status">{feedback}</p>}
    </DialogContent></Dialog>
  </div></main>;
}
