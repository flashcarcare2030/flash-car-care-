import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert, ActivityIndicator, Linking, SafeAreaView, ScrollView, StatusBar,
  StyleSheet, Text, TextInput, TouchableOpacity, View, RefreshControl
} from 'react-native';

// Flash Car Care — lightweight customer app
// Public Supabase publishable key only. Never place service_role keys in a mobile app.
const SUPABASE_URL = 'https://jsekidhcvipsbqrnxqhy.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ITy4j3UciUamVHb4hwFauw_5dShbGiP';
const WHATSAPP = '201559232247';
const C = {
  bg: '#061321', panel: '#0B2033', panel2: '#102B40', teal: '#13D5D0', tealDark: '#087E86',
  gold: '#F2C64D', gold2: '#D9A92E', white: '#F7FAFC', muted: '#9CB0C0', line: '#1B5266',
  green: '#35C982', red: '#FF7777'
};
const SERVICES = [
  { name: 'غسيل خارجي', price: 250, icon: '🚘', desc: 'تنظيف الهيكل الخارجي والعناية بالمظهر' },
  { name: 'غسيل داخلي', price: 250, icon: '🧽', desc: 'تنظيف المقصورة والتابلوه والأرضيات' },
  { name: 'داخلي وخارجي', price: 350, icon: '✨', desc: 'تنظيف شامل من الداخل والخارج' },
  { name: 'غسيل عميق', price: 600, icon: '💎', desc: 'عناية أعمق بالمقاعد والأرضيات' },
  { name: 'تنظيف كيماوي', price: 900, icon: '🫧', desc: 'تنظيف متخصص بمواد مخصصة' },
  { name: 'تلميع يدوي', price: 750, icon: '🌟', desc: 'لمسات يدوية لتحسين المظهر' }
];
const PACKAGES = [
  { name: 'فضية', price: 600, detail: '4 غسلات خارجية', washes: 4, service: 'غسيل خارجي', color: '#C8D1DC' },
  { name: 'ذهبية', price: 1000, detail: '3 غسلات داخلية وخارجية', washes: 3, service: 'داخلي وخارجي', color: C.gold },
  { name: 'بلاتينية VIP', price: 1200, detail: '4 غسلات داخلية وخارجية', washes: 4, service: 'داخلي وخارجي', color: '#E7EDF5' }
];
const AREAS = ['التجمع الخامس', 'مدينتي', 'مصر الجديدة', 'مدينة نصر', 'منطقة أخرى'];
const SLOTS = ['9 صباحًا - 11 صباحًا', '11 صباحًا - 1 ظهرًا', '1 ظهرًا - 3 عصرًا', '3 عصرًا - 5 مساءً'];
const money = n => `${Number(n || 0).toLocaleString('en-US')} جنيه`;

async function api(path, options = {}, token) {
  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${token || SUPABASE_KEY}`,
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  const response = await fetch(`${SUPABASE_URL}${path}`, { ...options, headers });
  const bodyText = await response.text();
  let data = null;
  try { data = bodyText ? JSON.parse(bodyText) : null; } catch (_) { data = bodyText; }
  if (!response.ok) throw new Error(data?.message || data?.msg || data?.hint || bodyText || `HTTP ${response.status}`);
  return data;
}

function Button({ title, onPress, outline = false, disabled = false, small = false, style }) {
  return <TouchableOpacity activeOpacity={0.82} disabled={disabled} onPress={onPress}
    style={[styles.button, outline && styles.buttonOutline, disabled && { opacity: .5 }, small && { paddingVertical: 9 }, style]}>
    <Text style={[styles.buttonText, outline && { color: C.teal }, small && { fontSize: 12 }]}>{title}</Text>
  </TouchableOpacity>;
}
function Field({ label, value, onChangeText, placeholder, keyboardType, multiline, secureTextEntry }) {
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput
    value={value} onChangeText={onChangeText} placeholder={placeholder || label} placeholderTextColor="#71899B"
    keyboardType={keyboardType || 'default'} multiline={multiline} secureTextEntry={secureTextEntry}
    textAlign="right" style={[styles.input, multiline && { minHeight: 82, textAlignVertical: 'top' }]} /></View>;
}
function Choice({ label, active, onPress }) {
  return <TouchableOpacity onPress={onPress} style={[styles.choice, active && styles.choiceActive]}>
    <Text style={[styles.choiceText, active && { color: C.gold }]}>{label}</Text>
  </TouchableOpacity>;
}
function Section({ title, subtitle, children }) {
  return <View style={styles.section}><Text style={styles.sectionTitle}>{title}</Text>{subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}{children}</View>;
}
function Card({ children, style }) { return <View style={[styles.card, style]}>{children}</View>; }

export default function App() {
  const [tab, setTab] = useState('home');
  const [screen, setScreen] = useState('home');
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [session, setSession] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [auth, setAuth] = useState({ email: '', password: '', name: '', phone: '' });
  const [profile, setProfile] = useState({ name: '', phone: '', car: '' });
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedService, setSelectedService] = useState(SERVICES[0].name);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [carSize, setCarSize] = useState('سيدان');
  const [booking, setBooking] = useState({ name: '', phone: '', car: '', area: AREAS[0], address: '', date: '', time: SLOTS[0], notes: '', payment: 'نقدي' });
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [tracking, setTracking] = useState(null);
  const [supportText, setSupportText] = useState('');
  const currentService = SERVICES.find(x => x.name === selectedService) || SERVICES[0];
  const total = currentService.price + (carSize === 'SUV / 4x4' ? 35 : 0);

  useEffect(() => { if (session?.access_token) loadCustomerData(); }, [session]);
  useEffect(() => { loadReviews(); }, []);

  async function signInOrUp() {
    if (!auth.email.trim() || !auth.password.trim()) return Alert.alert('بيانات ناقصة', 'اكتب البريد الإلكتروني وكلمة المرور.');
    setBusy(true);
    try {
      if (authMode === 'signup') {
        const data = await api('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email: auth.email.trim(), password: auth.password, data: { full_name: auth.name, phone: auth.phone } }) });
        if (data?.access_token) setSession(data);
        else Alert.alert('تم إنشاء الحساب', 'راجع بريدك الإلكتروني لتأكيد الحساب إذا طُلب منك ذلك، ثم سجّل الدخول.');
      } else {
        const data = await api('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: auth.email.trim(), password: auth.password }) });
        setSession(data);
        setProfile(p => ({ ...p, name: data.user?.user_metadata?.full_name || p.name, phone: data.user?.user_metadata?.phone || p.phone }));
      }
    } catch (e) { Alert.alert('تعذر إتمام العملية', e.message); }
    finally { setBusy(false); }
  }
  async function loadCustomerData() {
    if (!session?.access_token) return;
    try {
      const rows = await api(`/rest/v1/bookings?select=*&customer_user_id=eq.${session.user.id}&order=created_at.desc`, {}, session.access_token);
      setBookings(rows || []);
    } catch (_) { setBookings([]); }
  }
  async function loadReviews() {
    try { const rows = await api('/rest/v1/customer_reviews?select=customer_name,rating,comment,created_at&status=eq.approved&order=created_at.desc&limit=30'); setReviews(rows || []); }
    catch (_) { setReviews([]); }
  }
  async function submitBooking() {
    const name = booking.name.trim(), phone = booking.phone.trim(), car = booking.car.trim();
    if (!name || !phone || !car || !booking.date || !booking.time || !booking.area) return Alert.alert('بيانات ناقصة', 'أكمل الاسم ورقم الهاتف ونوع السيارة والمنطقة والتاريخ والموعد.');
    if (!/^[0-9+\s-]{8,20}$/.test(phone)) return Alert.alert('رقم غير صحيح', 'راجع رقم الهاتف.');
    if (booking.date < new Date().toISOString().slice(0, 10)) return Alert.alert('تاريخ غير صحيح', 'اختر تاريخًا اليوم أو بعده.');
    setBusy(true);
    const price = selectedPackage ? selectedPackage.price : total;
    const serviceName = selectedPackage ? `الباقة ${selectedPackage.name}` : selectedService;
    const notes = [`حجم السيارة: ${carSize}`, `العنوان: ${booking.address || 'لم يحدد'}`, `طريقة الدفع: ${booking.payment}`, booking.notes].filter(Boolean).join(' | ');
    try {
      await api('/rest/v1/bookings', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({
        customer_name: name, phone, car, area: booking.area, service: serviceName,
        booking_date: booking.date, booking_time: booking.time, price, notes, status: 'pending',
        customer_user_id: session?.user?.id || null
      }) });
      setProfile({ name, phone, car });
      setBooking(b => ({ ...b, name, phone, car }));
      Alert.alert('تم استلام طلبك بنجاح', 'طلب الحجز في انتظار تأكيد الموعد من فريق Flash Car Care.', [
        { text: 'إرسال التفاصيل على واتساب', onPress: () => openWhatsApp(`طلب حجز جديد - Flash Car Care\nالاسم: ${name}\nالهاتف: ${phone}\nالسيارة: ${car} (${carSize})\nالخدمة: ${serviceName}\nالسعر المبدئي: ${money(price)}\nالمنطقة: ${booking.area}\nالعنوان: ${booking.address}\nالتاريخ: ${booking.date}\nالفترة: ${booking.time}\nالدفع: ${booking.payment}\nملاحظات: ${booking.notes}`) },
        { text: 'حسنًا', style: 'cancel' }
      ]);
      setSelectedPackage(null); setScreen('home'); setTab('home');
      if (session?.access_token) loadCustomerData();
    } catch (e) { Alert.alert('لم يتم تسجيل الحجز', `${e.message}\nيمكنك إرسال الطلب مباشرة عبر واتساب.`); }
    finally { setBusy(false); }
  }
  function openWhatsApp(message = 'مرحبًا Flash Car Care، أحتاج المساعدة.') {
    Linking.openURL(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`).catch(() => Alert.alert('تعذر فتح واتساب'));
  }
  function openMap() { Linking.openURL('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(booking.address || booking.area)); }
  async function refresh() { setRefreshing(true); await Promise.all([loadCustomerData(), loadReviews()]); setRefreshing(false); }
  async function submitReview() {
    if (!session?.access_token) return Alert.alert('يلزم تسجيل الدخول', 'سجّل الدخول قبل إرسال تقييمك.');
    if (reviewText.trim().length < 3) return Alert.alert('اكتب تعليقك', 'اكتب تعليقًا قصيرًا عن تجربتك.');
    setBusy(true);
    try {
      await api('/rest/v1/customer_reviews', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ customer_name: profile.name || session.user.user_metadata?.full_name || session.user.email, rating, comment: reviewText.trim(), status: 'pending' }) }, session.access_token);
      setReviewText(''); Alert.alert('شكرًا لتقييمك', 'تم استلام التقييم وسيظهر بعد مراجعة الإدارة.');
    } catch (e) { Alert.alert('تعذر إرسال التقييم', e.message); }
    finally { setBusy(false); }
  }
  async function loadTracking(bookingId) {
    setBusy(true);
    try {
      const rows = await api(`/rest/v1/fcc_technician_locations?select=latitude,longitude,updated_at,employee_name&booking_id=eq.${bookingId}&order=updated_at.desc&limit=1`);
      setTracking(rows?.[0] || null);
      if (!rows?.length) Alert.alert('التتبع غير متاح حاليًا', 'سيظهر موقع الفني بعد بدء مشاركة موقعه من فريق التشغيل.');
    } catch (e) { Alert.alert('التتبع غير متاح', 'تأكد من تفعيل جدول التتبع وسياسات الوصول في قاعدة البيانات.'); }
    finally { setBusy(false); }
  }
  function setB(key, value) { setBooking(old => ({ ...old, [key]: value })); }
  function go(name) { setScreen(name); setTab(name); }
  function selectService(name) { setSelectedService(name); setSelectedPackage(null); setScreen('booking'); setTab('booking'); }
  function selectPackage(item) { setSelectedPackage(item); setScreen('booking'); setTab('booking'); }

  const navItems = [ ['home', 'الرئيسية', '⌂'], ['services', 'خدماتنا', '✦'], ['booking', 'احجز الآن', '＋'], ['orders', 'حجوزاتي', '▤'], ['profile', 'حسابي', '●'] ];
  const pageTitle = ({ home: 'الرئيسية', services: 'خدماتنا', booking: 'احجز خدمتك', packages: 'باقات الاشتراك', orders: 'حجوزاتي', profile: 'حسابي', offers: 'العروض', reviews: 'تقييمات العملاء', support: 'الدعم والمساعدة', tracking: 'تتبع الفني', auth: 'حساب العميل' })[screen] || 'FLASH CAR CARE';

  return <SafeAreaView style={styles.safe}><StatusBar barStyle="light-content" backgroundColor={C.bg} />
    <View style={styles.header}><TouchableOpacity onPress={() => go('home')}><Text style={styles.logo}>FLASH<Text style={{ color: C.gold }}>✦</Text></Text><Text style={styles.logoSub}>CAR CARE</Text></TouchableOpacity><View style={{ alignItems: 'flex-end' }}><Text style={styles.headerTitle}>{pageTitle}</Text><Text style={styles.headerHint}>Drive Clean • Drive Happy</Text></View></View>
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.teal} />}>
      {screen === 'home' && <>
        <View style={styles.hero}><Text style={styles.heroTag}>PREMIUM MOBILE CAR CARE</Text><Text style={styles.heroTitle}>سيارتك تستحق{ '\n' }<Text style={{ color: C.gold }}>عناية استثنائية</Text></Text><Text style={styles.heroDesc}>خدمة غسيل وتنظيف احترافية لحد باب بيتك.</Text><Button title="احجز خدمتك الآن  ←" onPress={() => go('booking')} style={{ alignSelf: 'flex-end', minWidth: 190 }} /><View style={styles.heroCar}><Text style={{ fontSize: 64 }}>🚘</Text><Text style={styles.heroCarText}>FLASH PREMIUM CARE</Text></View></View>
        <View style={styles.quickGrid}>{[['booking','احجز الآن','▣'],['services','خدماتنا','✧'],['packages','باقاتنا','♛'],['offers','العروض','٪'],['reviews','تقييمات العملاء','★'],['support','الدعم','☎']].map(x => <TouchableOpacity key={x[0]} onPress={() => go(x[0])} style={styles.quick}><Text style={styles.quickIcon}>{x[2]}</Text><Text style={styles.quickText}>{x[1]}</Text></TouchableOpacity>)}</View>
        <Section title="خدمات فلاش المميزة" subtitle="عناية احترافية تناسب سيارتك"><View style={styles.list}>{SERVICES.slice(0, 3).map(s => <TouchableOpacity key={s.name} onPress={() => selectService(s.name)} style={styles.serviceRow}><Text style={styles.rowArrow}>‹</Text><View style={{ flex: 1 }}><Text style={styles.rowTitle}>{s.name}</Text><Text style={styles.rowDesc}>{s.desc}</Text><Text style={styles.rowPrice}>{money(s.price)}</Text></View><Text style={styles.rowIcon}>{s.icon}</Text></TouchableOpacity>)}</View><Button title="عرض كل الخدمات" outline onPress={() => go('services')} /></Section>
        <Card style={styles.whatsCard}><Text style={styles.whatsTitle}>تواصل معنا عبر واتساب</Text><Text style={styles.whatsNumber}>01559232247</Text><Button title="ابدأ محادثة" onPress={() => openWhatsApp()} /></Card>
      </>}
      {screen === 'services' && <Section title="خدماتنا" subtitle="اختار مستوى العناية المناسب"><View style={styles.list}>{SERVICES.map(s => <TouchableOpacity key={s.name} onPress={() => selectService(s.name)} style={styles.serviceRow}><Text style={styles.rowArrow}>‹</Text><View style={{ flex: 1 }}><Text style={styles.rowTitle}>{s.name}</Text><Text style={styles.rowDesc}>{s.desc}</Text><Text style={styles.rowPrice}>{money(s.price)} <Text style={styles.muted}>للسيدان</Text></Text></View><Text style={styles.rowIcon}>{s.icon}</Text></TouchableOpacity>)}</View><Text style={styles.note}>يضاف 35 جنيهًا لسيارات SUV / 4x4.</Text><Button title="احجز خدمة" onPress={() => go('booking')} /></Section>}
      {screen === 'packages' && <Section title="الباقات المميزة" subtitle="اشتراكات شهرية لقيمة أكبر"><View style={styles.list}>{PACKAGES.map(p => <TouchableOpacity key={p.name} onPress={() => selectPackage(p)} style={[styles.packageCard, { borderColor: p.color }]}><View style={styles.packageHead}><Text style={[styles.packageName, { color: p.color }]}>{p.name === 'بلاتينية VIP' ? '♛ ' : '✦ '}{p.name}</Text><Text style={styles.packagePrice}>{money(p.price)}</Text></View><Text style={styles.packageDetail}>{p.detail}</Text><Text style={styles.packageDetail}>مدة الاشتراك: شهر واحد</Text><Button title="اشترك الآن" small onPress={() => selectPackage(p)} /></TouchableOpacity>)}</View></Section>}
      {screen === 'booking' && <>
        <Section title="اختار الخدمة" subtitle="تقدر تحجز كضيف أو بعد تسجيل الدخول"><View style={styles.wrap}>{SERVICES.map(s => <Choice key={s.name} label={`${s.name} • ${money(s.price)}`} active={!selectedPackage && selectedService === s.name} onPress={() => { setSelectedService(s.name); setSelectedPackage(null); }} />)}</View><Text style={styles.label}>نوع السيارة</Text><View style={styles.wrap}><Choice label="سيدان" active={carSize === 'سيدان'} onPress={() => setCarSize('سيدان')} /><Choice label="SUV / 4x4 (+35 ج)" active={carSize === 'SUV / 4x4'} onPress={() => setCarSize('SUV / 4x4')} /></View><Text style={styles.label}>الباقة (اختياري)</Text><View style={styles.wrap}>{PACKAGES.map(p => <Choice key={p.name} label={`${p.name} • ${money(p.price)}`} active={selectedPackage?.name === p.name} onPress={() => setSelectedPackage(p)} />)}</View></Section>
        <Section title="بيانات الحجز"><Field label="الاسم بالكامل *" value={booking.name} onChangeText={v => setB('name', v)} /><Field label="رقم الموبايل / واتساب *" value={booking.phone} onChangeText={v => setB('phone', v)} keyboardType="phone-pad" /><Field label="نوع السيارة / الموديل *" value={booking.car} onChangeText={v => setB('car', v)} placeholder="مثال: تويوتا كورولا" /><Text style={styles.label}>المنطقة *</Text><View style={styles.wrap}>{AREAS.map(a => <Choice key={a} label={a} active={booking.area === a} onPress={() => setB('area', a)} />)}</View><Field label="العنوان / اسم الكمبوند" value={booking.address} onChangeText={v => setB('address', v)} /><Button title="فتح العنوان على الخريطة" outline small onPress={openMap} /><Field label="تاريخ الحجز (YYYY-MM-DD) *" value={booking.date} onChangeText={v => setB('date', v)} placeholder="2026-12-25" /><Text style={styles.label}>الفترة المناسبة *</Text><View style={styles.wrap}>{SLOTS.map(s => <Choice key={s} label={s} active={booking.time === s} onPress={() => setB('time', s)} />)}</View><Text style={styles.label}>طريقة الدفع</Text><View style={styles.wrap}><Choice label="نقدي عند التنفيذ" active={booking.payment === 'نقدي'} onPress={() => setB('payment', 'نقدي')} /><Choice label="إلكتروني (يتم التأكيد)" active={booking.payment === 'إلكتروني'} onPress={() => setB('payment', 'إلكتروني')} /></View><Field label="ملاحظات إضافية" value={booking.notes} onChangeText={v => setB('notes', v)} multiline /></Section>
        <Card><Text style={styles.totalLabel}>السعر المبدئي</Text><Text style={styles.totalPrice}>{money(selectedPackage ? selectedPackage.price : total)}</Text><Text style={styles.note}>السعر النهائي وأي إضافات يتم تأكيدها معك قبل التنفيذ.</Text><Button title={busy ? 'جاري إرسال الطلب...' : 'تأكيد طلب الحجز'} disabled={busy} onPress={submitBooking} /></Card>
      </>}
      {screen === 'orders' && <Section title="حجوزاتي" subtitle={session ? 'حجوزات حسابك' : 'سجّل الدخول لعرض حجوزاتك ومتابعتها'}>{!session ? <><Button title="تسجيل الدخول" onPress={() => go('auth')} /><Text style={styles.note}>الحجز متاح بدون حساب، لكن سجل الحجوزات والتتبع يحتاجان تسجيل الدخول.</Text></> : <>{bookings.length === 0 ? <Text style={styles.empty}>لا توجد حجوزات مرتبطة بحسابك حتى الآن.</Text> : bookings.map(b => <Card key={b.id}><View style={styles.packageHead}><Text style={styles.rowTitle}>{b.service}</Text><Text style={styles.status}>{b.status === 'done' || b.status === 'completed' ? 'تم التنفيذ' : b.status === 'confirmed' ? 'مؤكد' : 'قيد المراجعة'}</Text></View><Text style={styles.rowDesc}>التاريخ: {b.booking_date} • {b.booking_time}</Text><Text style={styles.rowDesc}>السيارة: {b.car} • {b.area}</Text><Text style={styles.rowPrice}>{money(b.price)}</Text><Button title="تتبع الفني" small outline onPress={() => loadTracking(b.id)} /></Card>)}{tracking ? <Card><Text style={styles.rowTitle}>آخر موقع للفني {tracking.employee_name || ''}</Text><Text style={styles.rowDesc}>تم التحديث: {tracking.updated_at}</Text><Button title="فتح موقع الفني على الخريطة" onPress={() => Linking.openURL(`https://www.google.com/maps?q=${tracking.latitude},${tracking.longitude}`)} /></Card> : null}<Button title="تحديث الحجوزات" outline onPress={refresh} /></>}</Section>}
      {screen === 'profile' && <Section title="حساب العميل" subtitle="بياناتك وخدماتك في مكان واحد">{session ? <><Card><Text style={styles.rowTitle}>{session.user?.user_metadata?.full_name || session.user?.email}</Text><Text style={styles.rowDesc}>{session.user?.email}</Text><Text style={styles.rowDesc}>{profile.phone}</Text></Card><Button title="حجوزاتي" onPress={() => go('orders')} /><Button title="تسجيل الخروج" outline onPress={() => { setSession(null); setBookings([]); }} /></> : <><Text style={styles.note}>سجّل الدخول لمتابعة الحجوزات وحفظ بياناتك.</Text><Button title="تسجيل الدخول / إنشاء حساب" onPress={() => go('auth')} /></>}<Button title="تقييمات العملاء" outline onPress={() => go('reviews')} /><Button title="الدعم والمساعدة" outline onPress={() => go('support')} /></Section>}
      {screen === 'auth' && <Section title={authMode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب'}><View style={styles.wrap}><Choice label="دخول" active={authMode === 'login'} onPress={() => setAuthMode('login')} /><Choice label="حساب جديد" active={authMode === 'signup'} onPress={() => setAuthMode('signup')} /></View>{authMode === 'signup' ? <><Field label="الاسم" value={auth.name} onChangeText={v => setAuth(a => ({ ...a, name: v }))} /><Field label="رقم الهاتف" value={auth.phone} onChangeText={v => setAuth(a => ({ ...a, phone: v }))} keyboardType="phone-pad" /></> : null}<Field label="البريد الإلكتروني" value={auth.email} onChangeText={v => setAuth(a => ({ ...a, email: v }))} keyboardType="email-address" /><Field label="كلمة المرور" value={auth.password} onChangeText={v => setAuth(a => ({ ...a, password: v }))} secureTextEntry /><Button title={busy ? 'انتظر...' : authMode === 'login' ? 'دخول' : 'إنشاء الحساب'} disabled={busy} onPress={signInOrUp} /><Text style={styles.note}>قد يتطلب الحساب الجديد تأكيد البريد الإلكتروني وفق إعدادات Supabase.</Text></Section>}
      {screen === 'offers' && <Section title="عروض Flash" subtitle="تابع العروض والباقات الخاصة"><Card><Text style={styles.packageName}>عروض موسمية</Text><Text style={styles.rowDesc}>تابعنا لمعرفة العروض المتاحة في منطقتك ومواعيدها.</Text><Button title="اسأل عن العروض الحالية" onPress={() => openWhatsApp('مرحبًا، ما العروض المتاحة حاليًا من Flash Car Care؟')} /></Card><Button title="عرض الباقات" outline onPress={() => go('packages')} /></Section>}
      {screen === 'reviews' && <Section title="تقييمات العملاء" subtitle="آراء وتجارب عملائنا"><Card><Text style={styles.rowTitle}>شاركنا تجربتك</Text><View style={styles.wrap}>{[1,2,3,4,5].map(n => <Choice key={n} label={'★'.repeat(n)} active={rating === n} onPress={() => setRating(n)} />)}</View><Field label="اكتب تعليقك" value={reviewText} onChangeText={setReviewText} multiline /><Button title="إرسال التقييم" disabled={busy} onPress={submitReview} /></Card>{reviews.length ? reviews.map((r,i) => <Card key={`${r.created_at}-${i}`}><Text style={styles.rowTitle}>{(r.customer_name || 'عميل').split(' ')[0]} ****</Text><Text style={{ color: C.gold, marginVertical: 5 }}>{'★'.repeat(Number(r.rating))}{'☆'.repeat(5-Number(r.rating))}</Text><Text style={styles.rowDesc}>{r.comment}</Text></Card>) : <Text style={styles.empty}>لا توجد تقييمات منشورة حاليًا.</Text>}</Section>}
      {screen === 'support' && <Section title="الدعم والمساعدة" subtitle="فريق Flash Car Care معك"><Field label="اكتب استفسارك" value={supportText} onChangeText={setSupportText} multiline /><Button title="تواصل عبر واتساب" onPress={() => openWhatsApp(supportText || 'مرحبًا، أحتاج مساعدة من Flash Car Care.')} /><Button title="اتصال هاتفي" outline onPress={() => Linking.openURL('tel:01559232247')} /><Text style={styles.note}>للاستفسارات والشكاوى ومتابعة الطلبات: 01559232247</Text></Section>}
      {screen === 'tracking' && <Section title="تتبع الفني"><Text style={styles.empty}>افتح حجوزاتك واختر طلبًا مؤكدًا لعرض آخر موقع متاح للفني.</Text><Button title="العودة إلى حجوزاتي" onPress={() => go('orders')} /></Section>}
      <View style={styles.footer}><Text style={styles.logo}>FLASH CAR CARE</Text><Text style={styles.footerText}>PREMIUM MOBILE CAR CARE • 01559232247</Text></View>
    </ScrollView>
    <View style={styles.bottomNav}>{navItems.map(n => <TouchableOpacity key={n[0]} onPress={() => go(n[0])} style={styles.navItem}><Text style={[styles.navIcon, (tab === n[0] || screen === n[0]) && { color: C.gold }]}>{n[2]}</Text><Text style={[styles.navText, (tab === n[0] || screen === n[0]) && { color: C.gold }]}>{n[1]}</Text></TouchableOpacity>)}</View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg }, scroll: { flex: 1 }, content: { paddingHorizontal: 16, paddingBottom: 24 },
  header: { minHeight: 72, paddingHorizontal: 18, paddingVertical: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: C.line, backgroundColor: C.bg },
  logo: { color: C.white, fontSize: 22, fontWeight: '900', letterSpacing: 1.4 }, logoSub: { color: C.gold, fontSize: 9, letterSpacing: 4, textAlign: 'center', fontWeight: '800' }, headerTitle: { color: C.white, fontSize: 15, fontWeight: '800' }, headerHint: { color: C.muted, fontSize: 9, marginTop: 3 },
  hero: { marginTop: 15, padding: 20, minHeight: 330, borderRadius: 22, overflow: 'hidden', backgroundColor: '#09243A', borderWidth: 1, borderColor: C.tealDark }, heroTag: { color: C.teal, fontSize: 10, letterSpacing: 2, textAlign: 'right' }, heroTitle: { color: C.white, fontSize: 29, fontWeight: '900', textAlign: 'right', lineHeight: 42, marginTop: 15 }, heroDesc: { color: '#D3E0E9', textAlign: 'right', fontSize: 13, marginVertical: 12 }, heroCar: { marginTop: 16, alignItems: 'center', borderTopWidth: 1, borderTopColor: '#1D6574', paddingTop: 12 }, heroCarText: { color: C.teal, fontSize: 10, letterSpacing: 3, fontWeight: '800' },
  button: { backgroundColor: C.gold, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', marginTop: 12 }, buttonOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.teal }, buttonText: { color: '#101820', fontSize: 14, fontWeight: '900' },
  quickGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 14 }, quick: { width: '31.5%', minHeight: 94, borderRadius: 16, borderWidth: 1, borderColor: C.tealDark, backgroundColor: C.panel, alignItems: 'center', justifyContent: 'center', marginBottom: 9 }, quickIcon: { color: C.gold, fontSize: 28, marginBottom: 6 }, quickText: { color: C.white, fontSize: 11, fontWeight: '800' },
  section: { marginTop: 25 }, sectionTitle: { color: C.white, textAlign: 'right', fontSize: 21, fontWeight: '900' }, subtitle: { color: C.muted, textAlign: 'right', fontSize: 12, marginTop: 5, marginBottom: 13 }, card: { backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 15, marginTop: 11 }, list: { marginTop: 5 }, serviceRow: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: C.panel, borderWidth: 1, borderColor: C.tealDark, borderRadius: 15, padding: 13, marginBottom: 10 }, rowIcon: { fontSize: 30, marginLeft: 12 }, rowArrow: { color: C.gold, fontSize: 27, marginRight: 5, marginLeft: 9 }, rowTitle: { color: C.white, textAlign: 'right', fontSize: 15, fontWeight: '900' }, rowDesc: { color: C.muted, textAlign: 'right', fontSize: 11, marginTop: 4 }, rowPrice: { color: C.gold, textAlign: 'right', fontSize: 14, fontWeight: '900', marginTop: 6 }, muted: { color: C.muted, fontSize: 10 },
  packageCard: { backgroundColor: C.panel, borderWidth: 1, borderRadius: 16, padding: 15, marginBottom: 11 }, packageHead: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' }, packageName: { color: C.gold, fontSize: 16, fontWeight: '900', textAlign: 'right' }, packagePrice: { color: C.gold, fontSize: 17, fontWeight: '900' }, packageDetail: { color: C.muted, textAlign: 'right', marginTop: 7, fontSize: 12 },
  field: { marginTop: 13 }, label: { color: '#DDE8F0', textAlign: 'right', fontSize: 12, fontWeight: '700', marginBottom: 7, marginTop: 10 }, input: { minHeight: 47, borderWidth: 1, borderColor: '#28516A', backgroundColor: '#071A2A', borderRadius: 10, color: C.white, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 }, wrap: { flexDirection: 'row-reverse', flexWrap: 'wrap', marginTop: 5, marginBottom: 5 }, choice: { borderWidth: 1, borderColor: '#31556A', backgroundColor: '#0A1B2A', paddingHorizontal: 11, paddingVertical: 10, borderRadius: 10, marginLeft: 7, marginBottom: 7 }, choiceActive: { borderColor: C.gold, backgroundColor: '#302A18' }, choiceText: { color: '#D5E0E8', fontSize: 11, fontWeight: '700' },
  totalLabel: { color: C.muted, textAlign: 'center', fontSize: 12 }, totalPrice: { color: C.gold, textAlign: 'center', fontSize: 27, fontWeight: '900', marginTop: 5 }, note: { color: C.muted, fontSize: 11, textAlign: 'right', marginTop: 10, lineHeight: 19 }, empty: { color: C.muted, textAlign: 'center', padding: 24, lineHeight: 23 }, status: { color: C.green, fontSize: 11, fontWeight: '900' }, whatsCard: { borderColor: C.gold2, marginTop: 20 }, whatsTitle: { color: C.white, fontSize: 15, fontWeight: '900', textAlign: 'center' }, whatsNumber: { color: C.gold, fontSize: 22, fontWeight: '900', textAlign: 'center', marginTop: 7 }, footer: { alignItems: 'center', paddingVertical: 25 }, footerText: { color: C.muted, fontSize: 9, letterSpacing: 1.4, marginTop: 5 }, bottomNav: { flexDirection: 'row-reverse', backgroundColor: '#04101C', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8, paddingBottom: 5 }, navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' }, navIcon: { color: '#A8BAC8', fontSize: 21 }, navText: { color: '#A8BAC8', fontSize: 9, marginTop: 3, fontWeight: '700' }
});
