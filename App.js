
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert, ActivityIndicator, Image, ImageBackground, Linking,
  SafeAreaView, ScrollView, StatusBar, StyleSheet, Text,
  TextInput, TouchableOpacity, View, RefreshControl,
  KeyboardAvoidingView, Platform
} from 'react-native';

// ============================================
// FLASH CAR CARE — PREMIUM CUSTOMER APP
// BLACK / ELECTRIC BLUE / GOLD
// ============================================

const SUPABASE_URL = 'https://jsekidhcvipsbqrnxqhy.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ITy4j3UciUamVHb4hwFauw_5dShbGiP';
const WHATSAPP = '201559232247';
const PHONE = '01559232247';

const C = {
  bg: '#070B14',
  panel: '#101827',
  panel2: '#142238',
  panel3: '#1B2D46',
  blue: '#168BFF',
  blue2: '#42B4FF',
  blueDark: '#0754A5',
  gold: '#D8B45A',
  gold2: '#F2D58B',
  white: '#F7FAFF',
  muted: '#9BAEC5',
  line: '#263A54',
  green: '#42D39A',
  red: '#FF7777',
  input: '#0B1422'
};

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=85';

const SERVICES = [
  { name: 'غسيل خارجي', price: 250, icon: '🚘', desc: 'تنظيف الهيكل الخارجي والعناية بالمظهر', image: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=700&q=80' },
  { name: 'غسيل داخلي', price: 250, icon: '🧽', desc: 'تنظيف المقصورة والتابلوه والأرضيات', image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=700&q=80' },
  { name: 'داخلي وخارجي', price: 350, icon: '✨', desc: 'تنظيف شامل من الداخل والخارج', image: 'https://images.unsplash.com/photo-1600705722905-3f6b6e7e1d3b?w=700&q=80' },
  { name: 'غسيل عميق', price: 600, icon: '💎', desc: 'عناية عميقة بالمقاعد والأرضيات', image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=700&q=80' },
  { name: 'تنظيف كيماوي', price: 900, icon: '🫧', desc: 'تنظيف متخصص بمواد مخصصة', image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=700&q=80' },
  { name: 'تلميع يدوي', price: 750, icon: '🌟', desc: 'لمسات يدوية لتحسين مظهر السيارة', image: 'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?w=700&q=80' }
];

const PACKAGES = [
  { name: 'فضية', price: 600, detail: '4 غسلات خارجية', washes: 4, service: 'غسيل خارجي', color: '#C7D0DE' },
  { name: 'ذهبية', price: 1000, detail: '3 غسلات داخلية وخارجية', washes: 3, service: 'داخلي وخارجي', color: C.gold },
  { name: 'بلاتينية VIP', price: 1200, detail: '4 غسلات داخلية وخارجية', washes: 4, service: 'داخلي وخارجي', color: '#E8ECF5' }
];

const AREAS = ['التجمع الخامس', 'مدينتي', 'مصر الجديدة', 'مدينة نصر', 'منطقة أخرى'];
const SLOTS = ['9 صباحًا - 11 صباحًا', '11 صباحًا - 1 ظهرًا', '1 ظهرًا - 3 عصرًا', '3 عصرًا - 5 مساءً'];

const money = n => `${Number(n || 0).toLocaleString('en-US')} جنيه`;

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

async function api(path, options = {}, token) {
  const response = await fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token || SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : null; } catch (_) { data = raw; }

  if (!response.ok) {
    throw new Error(data?.message || data?.msg || data?.hint || raw || `HTTP ${response.status}`);
  }
  return data;
}

// ============================================
// REUSABLE COMPONENTS
// ============================================

function Txt({ children, style }) {
  return <Text style={[styles.text, style]}>{children}</Text>;
}

function Button({ title, onPress, outline = false, disabled = false, small = false }) {
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        outline && styles.buttonOutline,
        small && styles.buttonSmall,
        disabled && { opacity: 0.5 }
      ]}
    >
      <Text style={[styles.buttonText, outline && { color: C.blue2 }, small && { fontSize: 12 }]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function Field({ label, value, onChangeText, placeholder, keyboardType, multiline, secureTextEntry, autoCapitalize }) {
  return (
    <View style={styles.field}>
      <Txt style={styles.label}>{label}</Txt>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || label}
        placeholderTextColor="#6F829A"
        keyboardType={keyboardType || 'default'}
        multiline={multiline}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize || 'sentences'}
        textAlign="right"
        style={[styles.input, multiline && { minHeight: 90, textAlignVertical: 'top' }]}
      />
    </View>
  );
}

function Choice({ label, active, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={[styles.choice, active && styles.choiceActive]}>
      <Txt style={[styles.choiceText, active && { color: C.blue2 }]}>{label}</Txt>
    </TouchableOpacity>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <View style={styles.section}>
      <Txt style={styles.sectionTitle}>{title}</Txt>
      {!!subtitle && <Txt style={styles.subtitle}>{subtitle}</Txt>}
      {children}
    </View>
  );
}

function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

function Divider() {
  return <View style={styles.divider} />;
}

// ============================================
// MAIN APP
// ============================================

export default function App() {
  const [screen, setScreen] = useState('home');
  const [tab, setTab] = useState('home');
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

  const [booking, setBooking] = useState({
    name: '', phone: '', car: '', area: AREAS[0], address: '',
    date: '', time: SLOTS[0], notes: '', payment: 'نقدي'
  });

  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [tracking, setTracking] = useState(null);
  const [supportText, setSupportText] = useState('');

  const currentService = useMemo(
    () => SERVICES.find(x => x.name === selectedService) || SERVICES[0],
    [selectedService]
  );

  const total = (selectedPackage ? selectedPackage.price : currentService.price) +
    (carSize === 'SUV / 4x4' ? 35 : 0);

  const pageTitles = {
    home: 'الرئيسية', services: 'خدماتنا', booking: 'احجز خدمتك',
    packages: 'باقات الاشتراك', orders: 'حجوزاتي', profile: 'حسابي',
    offers: 'العروض', reviews: 'تقييمات العملاء', support: 'الدعم والمساعدة',
    tracking: 'تتبع الفني', auth: 'حساب العميل'
  };

  function go(name) {
    setScreen(name);
    setTab(name);
  }

  function setB(key, value) {
    setBooking(old => ({ ...old, [key]: value }));
  }

  function selectService(name) {
    setSelectedService(name);
    setSelectedPackage(null);
    go('booking');
  }

  function selectPackage(item) {
    setSelectedPackage(item);
    setSelectedService(item.service);
    go('booking');
  }

  function openWhatsApp(message = 'مرحبًا Flash Car Care، أحتاج المساعدة.') {
    Linking.openURL(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`)
      .catch(() => Alert.alert('تعذر فتح واتساب'));
  }

  function openMap() {
    const destination = booking.address || booking.area;
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`)
      .catch(() => Alert.alert('تعذر فتح الخريطة'));
  }

  useEffect(() => {
    if (session?.user) {
      const m = session.user.user_metadata || {};
      setProfile(old => ({
        ...old,
        name: m.full_name || old.name,
        phone: m.phone || old.phone
      }));
    }
  }, [session]);

  useEffect(() => {
    if (session?.access_token) loadCustomerData();
  }, [session]);

  useEffect(() => { loadReviews(); }, []);

  // ============================================
  // AUTHENTICATION
  // ============================================

  async function signInOrUp() {
    const email = auth.email.trim().toLowerCase();

    if (!email || !auth.password.trim()) {
      return Alert.alert('بيانات ناقصة', 'اكتب البريد الإلكتروني وكلمة المرور.');
    }
    if (auth.password.length < 6) {
      return Alert.alert('كلمة المرور', 'كلمة المرور يجب ألا تقل عن 6 أحرف.');
    }
    if (authMode === 'signup' && (!auth.name.trim() || !auth.phone.trim())) {
      return Alert.alert('بيانات ناقصة', 'اكتب الاسم ورقم الهاتف.');
    }

    setBusy(true);
    try {
      if (authMode === 'signup') {
        const data = await api('/auth/v1/signup', {
          method: 'POST',
          body: JSON.stringify({
            email,
            password: auth.password,
            data: { full_name: auth.name.trim(), phone: auth.phone.trim() }
          })
        });

        if (data?.access_token) {
          setSession(data);
          setProfile({ name: auth.name.trim(), phone: auth.phone.trim(), car: '' });
          go('home');
        } else {
          Alert.alert('تم إنشاء الحساب', 'راجع بريدك الإلكتروني للتأكيد إذا طُلب منك ذلك، ثم سجّل الدخول.');
          setAuthMode('login');
        }
      } else {
        const data = await api('/auth/v1/token?grant_type=password', {
          method: 'POST',
          body: JSON.stringify({ email, password: auth.password })
        });
        setSession(data);
        setProfile(old => ({
          ...old,
          name: data.user?.user_metadata?.full_name || old.name,
          phone: data.user?.user_metadata?.phone || old.phone
        }));
        Alert.alert('أهلًا بك', 'تم تسجيل الدخول بنجاح.');
        go('home');
      }
    } catch (e) {
      Alert.alert('تعذر إتمام العملية', e.message);
    } finally {
      setBusy(false);
    }
  }

  async function loadCustomerData() {
    if (!session?.access_token) return;
    const phone = profile.phone || session.user?.user_metadata?.phone;
    if (!phone) { setBookings([]); return; }

    try {
      const rows = await api(
        `/rest/v1/bookings?select=*&phone=eq.${encodeURIComponent(phone)}&order=created_at.desc`,
        {},
        session.access_token
      );
      setBookings(rows || []);
    } catch (_) {
      setBookings([]);
    }
  }

  async function loadReviews() {
    try {
      const rows = await api(
        '/rest/v1/customer_reviews?select=customer_name,rating,comment,created_at&status=eq.approved&order=created_at.desc&limit=30'
      );
      setReviews(rows || []);
    } catch (_) {
      setReviews([]);
    }
  }

  // ============================================
  // BOOKING
  // ============================================

  async function submitBooking() {
    const name = booking.name.trim();
    const phone = booking.phone.trim();
    const car = booking.car.trim();

    if (!name || !phone || !car || !booking.date || !booking.time || !booking.area) {
      return Alert.alert('بيانات ناقصة', 'أكمل الاسم ورقم الهاتف ونوع السيارة والمنطقة والتاريخ والموعد.');
    }
    if (!/^[0-9+\s-]{8,20}$/.test(phone)) {
      return Alert.alert('رقم غير صحيح', 'راجع رقم الهاتف.');
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(booking.date) || booking.date < today()) {
      return Alert.alert('تاريخ غير صحيح', 'اكتب تاريخًا صحيحًا اليوم أو بعده بصيغة YYYY-MM-DD.');
    }

    setBusy(true);
    const serviceName = selectedPackage ? `الباقة ${selectedPackage.name}` : selectedService;
    const notes = [
      `حجم السيارة: ${carSize}`,
      `العنوان: ${booking.address || 'لم يحدد'}`,
      `طريقة الدفع: ${booking.payment}`,
      booking.notes.trim()
    ].filter(Boolean).join(' | ');

    try {
      await api('/rest/v1/bookings', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          customer_name: name,
          phone,
          car,
          area: booking.area,
          service: serviceName,
          booking_date: booking.date,
          booking_time: booking.time,
          price: total,
          notes,
          status: 'pending'
        })
      }, session?.access_token);

      setProfile({ name, phone, car });
      setBooking(old => ({ ...old, name, phone, car }));

      Alert.alert(
        'تم استلام طلبك بنجاح',
        'طلب الحجز في انتظار تأكيد الموعد من فريق Flash Car Care.',
        [
          {
            text: 'إرسال التفاصيل على واتساب',
            onPress: () => openWhatsApp(
              `طلب حجز جديد - Flash Car Care\n\nالاسم: ${name}\nالهاتف: ${phone}\nالسيارة: ${car}\nالحجم: ${carSize}\nالخدمة: ${serviceName}\nالسعر المبدئي: ${money(total)}\nالمنطقة: ${booking.area}\nالعنوان: ${booking.address}\nالتاريخ: ${booking.date}\nالفترة: ${booking.time}\nالدفع: ${booking.payment}\nملاحظات: ${booking.notes}`
            )
          },
          { text: 'حسنًا', style: 'cancel' }
        ]
      );

      setSelectedPackage(null);
      go('home');
      if (session?.access_token) loadCustomerData();
    } catch (e) {
      Alert.alert('لم يتم تسجيل الحجز', `${e.message}\nيمكنك التواصل معنا عبر واتساب.`);
    } finally {
      setBusy(false);
    }
  }

  // ============================================
  // REVIEWS / TRACKING / REFRESH / LOGOUT
  // ============================================

  async function submitReview() {
    if (!session?.access_token) {
      return Alert.alert('يلزم تسجيل الدخول', 'سجّل الدخول قبل إرسال تقييمك.');
    }
    if (reviewText.trim().length < 3) {
      return Alert.alert('اكتب تعليقك', 'اكتب تعليقًا قصيرًا عن تجربتك.');
    }

    setBusy(true);
    try {
      await api('/rest/v1/customer_reviews', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          customer_name: profile.name || session.user?.email,
          rating,
          comment: reviewText.trim(),
          status: 'pending'
        })
      }, session.access_token);

      setReviewText('');
      Alert.alert('شكرًا لتقييمك', 'تم استلام التقييم وسيظهر بعد مراجعة الإدارة.');
    } catch (e) {
      Alert.alert('تعذر إرسال التقييم', e.message);
    } finally {
      setBusy(false);
    }
  }

  async function loadTracking(bookingId) {
    setBusy(true);
    try {
      const rows = await api(
        `/rest/v1/fcc_technician_locations?select=latitude,longitude,updated_at,employee_name&booking_id=eq.${bookingId}&order=updated_at.desc&limit=1`,
        {},
        session?.access_token
      );
      setTracking(rows?.[0] || null);
      if (!rows?.length) {
        Alert.alert('التتبع غير متاح حاليًا', 'سيظهر موقع الفني بعد بدء مشاركة موقعه من فريق التشغيل.');
      }
    } catch (_) {
      Alert.alert('التتبع غير متاح', 'تأكد من تفعيل جدول التتبع وسياسات الوصول.');
    } finally {
      setBusy(false);
    }
  }

  function openTrackingMap() {
    if (!tracking) return;
    Linking.openURL(`https://www.google.com/maps?q=${tracking.latitude},${tracking.longitude}`)
      .catch(() => Alert.alert('تعذر فتح الخريطة'));
  }

  async function refresh() {
    setRefreshing(true);
    await Promise.all([loadCustomerData(), loadReviews()]);
    setRefreshing(false);
  }

  function logout() {
    Alert.alert('تسجيل الخروج', 'هل تريد تسجيل الخروج من حسابك؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'تسجيل الخروج',
        style: 'destructive',
        onPress: () => {
          setSession(null);
          setBookings([]);
          setTracking(null);
          setProfile({ name: '', phone: '', car: '' });
          go('home');
        }
      }
    ]);
  }

  // ============================================
  // HOME SCREEN
  // ============================================

  function HomeScreen() {
    const shortcuts = [
      ['booking', 'احجز الآن', '＋'],
      ['services', 'خدماتنا', '✦'],
      ['packages', 'باقاتنا', '♛'],
      ['offers', 'العروض', '٪'],
      ['orders', 'حجوزاتي', '▤'],
      ['support', 'الدعم', '☎']
    ];

    return (
      <>
        <ImageBackground source={{ uri: HERO_IMAGE }} style={styles.hero} imageStyle={styles.heroImage}>
          <View style={styles.heroShade} />
          <View style={styles.heroContent}>
            <View style={styles.heroPill}>
              <Txt style={styles.heroPillText}>PREMIUM MOBILE CAR CARE</Txt>
            </View>
            <Txt style={styles.heroTitle}>
              عناية تليق{'\n'}بسيارتك
            </Txt>
            <Txt style={styles.heroDesc}>
              تجربة عناية احترافية لسيارتك حتى باب بيتك.
            </Txt>
            <Button title="احجز خدمتك الآن  ←" onPress={() => go('booking')} />
            <View style={styles.heroFoot}>
              <View style={styles.heroDot} />
              <Txt style={styles.heroFootText}>احترافية • جودة • راحة</Txt>
            </View>
          </View>
        </ImageBackground>

        <View style={styles.quickGrid}>
          {shortcuts.map(item => (
            <TouchableOpacity key={item[0]} style={styles.quick} onPress={() => go(item[0])}>
              <View style={styles.quickIconBox}>
                <Txt style={styles.quickIcon}>{item[2]}</Txt>
              </View>
              <Txt style={styles.quickText}>{item[1]}</Txt>
            </TouchableOpacity>
          ))}
        </View>

        <Section title="خدمات فلاش المميزة" subtitle="اختار مستوى العناية المناسب لسيارتك">
          <View style={styles.serviceGrid}>
            {SERVICES.slice(0, 4).map(item => (
              <TouchableOpacity key={item.name} style={styles.serviceTile} onPress={() => selectService(item.name)}>
                <Image source={{ uri: item.image }} style={styles.serviceImage} />
                <View style={styles.serviceTileInfo}>
                  <Txt style={styles.serviceTileTitle}>{item.name}</Txt>
                  <Txt style={styles.serviceTilePrice}>{money(item.price)}</Txt>
                </View>
              </TouchableOpacity>
            ))}
          </View>
          <Button title="عرض جميع الخدمات" outline onPress={() => go('services')} />
        </Section>

        <TouchableOpacity style={styles.packageBanner} onPress={() => go('packages')} activeOpacity={0.85}>
          <View style={styles.packageBannerGlow} />
          <Txt style={styles.packageBannerEyebrow}>FLASH MEMBERSHIP</Txt>
          <Txt style={styles.packageBannerTitle}>اشترك في باقتك المفضلة</Txt>
          <Txt style={styles.packageBannerDesc}>عناية مستمرة وقيمة أفضل لسيارتك</Txt>
          <Txt style={styles.packageBannerLink}>اكتشف الباقات  ←</Txt>
        </TouchableOpacity>

        <Card style={styles.whatsCard}>
          <Txt style={styles.whatsTitle}>تواصل مع Flash Car Care</Txt>
          <Txt style={styles.whatsNumber}>{PHONE}</Txt>
          <Button title="ابدأ محادثة واتساب" onPress={() => openWhatsApp()} />
        </Card>
      </>
    );
  }

  // ============================================
  // SERVICES / PACKAGES
  // ============================================

  function ServicesScreen() {
    return (
      <Section title="خدماتنا" subtitle="عناية احترافية تناسب سيارتك">
        {SERVICES.map(item => (
          <TouchableOpacity key={item.name} style={styles.serviceListCard} onPress={() => selectService(item.name)}>
            <Image source={{ uri: item.image }} style={styles.serviceListImage} />
            <View style={styles.serviceListInfo}>
              <Txt style={styles.rowTitle}>{item.name}</Txt>
              <Txt style={styles.rowDesc}>{item.desc}</Txt>
              <Txt style={styles.rowPrice}>{money(item.price)} <Txt style={styles.muted}>للسيدان</Txt></Txt>
            </View>
            <Txt style={styles.rowArrow}>‹</Txt>
          </TouchableOpacity>
        ))}
        <Txt style={styles.note}>يضاف 35 جنيهًا لسيارات SUV / 4x4.</Txt>
        <Button title="احجز خدمتك" onPress={() => go('booking')} />
      </Section>
    );
  }

  function PackagesScreen() {
    return (
      <Section title="باقات الاشتراك" subtitle="قيمة أكبر وعناية مستمرة بسيارتك">
        {PACKAGES.map(item => (
          <View key={item.name} style={[styles.packageCard, { borderColor: item.color }]}>
            <View style={styles.packageTop}>
              <Txt style={[styles.packageName, { color: item.color }]}>{item.name}</Txt>
              <Txt style={styles.packagePrice}>{money(item.price)}</Txt>
            </View>
            <Txt style={styles.packageDetail}>{item.detail}</Txt>
            <Txt style={styles.packageDetail}>مدة الاشتراك: شهر واحد</Txt>
            <Button title="اشترك الآن" small onPress={() => selectPackage(item)} />
          </View>
        ))}
        <Txt style={styles.note}>يتم تأكيد الاشتراك وتفاصيل الدفع مع فريق Flash Car Care.</Txt>
      </Section>
    );
  }

  // ============================================
  // BOOKING
  // ============================================

  function BookingScreen() {
    return (
      <>
        <Section title="اختار الخدمة" subtitle="احجز كضيف أو من خلال حسابك">
          <View style={styles.wrap}>
            {SERVICES.map(item => (
              <Choice
                key={item.name}
                label={`${item.name} • ${money(item.price)}`}
                active={!selectedPackage && selectedService === item.name}
                onPress={() => { setSelectedService(item.name); setSelectedPackage(null); }}
              />
            ))}
          </View>

          <Txt style={styles.label}>نوع السيارة</Txt>
          <View style={styles.wrap}>
            <Choice label="سيدان" active={carSize === 'سيدان'} onPress={() => setCarSize('سيدان')} />
            <Choice label="SUV / 4x4 (+35 ج)" active={carSize === 'SUV / 4x4'} onPress={() => setCarSize('SUV / 4x4')} />
          </View>

          <Txt style={styles.label}>الباقة (اختياري)</Txt>
          <View style={styles.wrap}>
            {PACKAGES.map(item => (
              <Choice
                key={item.name}
                label={`${item.name} • ${money(item.price)}`}
                active={selectedPackage?.name === item.name}
                onPress={() => {
                  setSelectedPackage(selectedPackage?.name === item.name ? null : item);
                  if (selectedPackage?.name !== item.name) setSelectedService(item.service);
                }}
              />
            ))}
          </View>
        </Section>

        <Section title="بيانات الحجز" subtitle="أدخل بياناتك لتأكيد الطلب">
          <Field label="الاسم بالكامل *" value={booking.name} onChangeText={v => setB('name', v)} />
          <Field label="رقم الموبايل / واتساب *" value={booking.phone} onChangeText={v => setB('phone', v)} keyboardType="phone-pad" />
          <Field label="نوع السيارة / الموديل *" value={booking.car} onChangeText={v => setB('car', v)} placeholder="مثال: تويوتا كورولا" />

          <Txt style={styles.label}>المنطقة *</Txt>
          <View style={styles.wrap}>
            {AREAS.map(area => <Choice key={area} label={area} active={booking.area === area} onPress={() => setB('area', area)} />)}
          </View>

          <Field label="العنوان / اسم الكمبوند" value={booking.address} onChangeText={v => setB('address', v)} />
          <Button title="فتح العنوان على الخريطة" outline small onPress={openMap} />

          <Field label="تاريخ الحجز (YYYY-MM-DD) *" value={booking.date} onChangeText={v => setB('date', v)} placeholder="2026-12-25" />

          <Txt style={styles.label}>الفترة المناسبة *</Txt>
          <View style={styles.wrap}>
            {SLOTS.map(slot => <Choice key={slot} label={slot} active={booking.time === slot} onPress={() => setB('time', slot)} />)}
          </View>

          <Txt style={styles.label}>طريقة الدفع</Txt>
          <View style={styles.wrap}>
            <Choice label="نقدي عند التنفيذ" active={booking.payment === 'نقدي'} onPress={() => setB('payment', 'نقدي')} />
            <Choice label="إلكتروني (يتم التأكيد)" active={booking.payment === 'إلكتروني'} onPress={() => setB('payment', 'إلكتروني')} />
          </View>

          <Field label="ملاحظات إضافية" value={booking.notes} onChangeText={v => setB('notes', v)} multiline />
        </Section>

        <Card>
          <Txt style={styles.totalLabel}>السعر المبدئي</Txt>
          <Txt style={styles.totalPrice}>{money(total)}</Txt>
          <Txt style={styles.note}>السعر النهائي وأي إضافات يتم تأكيدها معك قبل التنفيذ.</Txt>
          <Button title={busy ? 'جاري إرسال الطلب...' : 'تأكيد طلب الحجز'} disabled={busy} onPress={submitBooking} />
        </Card>
      </>
    );
  }

  // ============================================
  // ORDERS
  // ============================================

  function OrdersScreen() {
    return (
      <Section title="حجوزاتي" subtitle="تابع طلبات خدماتك">
        {!session ? (
          <>
            <Txt style={styles.empty}>يمكنك الحجز بدون حساب، لكن عرض سجل الحجوزات يحتاج تسجيل الدخول.</Txt>
            <Button title="تسجيل الدخول" onPress={() => go('auth')} />
          </>
        ) : (
          <>
            {bookings.length === 0 ? (
              <Txt style={styles.empty}>لا توجد حجوزات مرتبطة برقم هاتف حسابك حتى الآن.</Txt>
            ) : bookings.map(item => (
              <Card key={item.id}>
                <View style={styles.packageTop}>
                  <Txt style={styles.rowTitle}>{item.service}</Txt>
                  <Txt style={styles.status}>
                    {['done', 'completed', 'تم التنفيذ'].includes(item.status) ? 'تم التنفيذ' :
                      ['confirmed', 'مؤكد'].includes(item.status) ? 'مؤكد' : 'قيد المراجعة'}
                  </Txt>
                </View>
                <Divider />
                <Txt style={styles.rowDesc}>التاريخ: {item.booking_date}</Txt>
                <Txt style={styles.rowDesc}>الموعد: {item.booking_time}</Txt>
                <Txt style={styles.rowDesc}>السيارة: {item.car}</Txt>
                <Txt style={styles.rowDesc}>المنطقة: {item.area}</Txt>
                <Txt style={styles.rowPrice}>{money(item.price)}</Txt>
                <Button title="تتبع الفني" small outline onPress={() => loadTracking(item.id)} />
              </Card>
            ))}

            {tracking && (
              <Card>
                <Txt style={styles.rowTitle}>آخر موقع للفني</Txt>
                <Txt style={styles.rowDesc}>{tracking.employee_name || ''}</Txt>
                <Txt style={styles.rowDesc}>آخر تحديث: {tracking.updated_at}</Txt>
                <Button title="فتح موقع الفني على الخريطة" onPress={openTrackingMap} />
              </Card>
            )}
            <Button title="تحديث الحجوزات" outline onPress={refresh} />
          </>
        )}
      </Section>
    );
  }

  // ============================================
  // PROFILE / AUTH
  // ============================================

  function ProfileScreen() {
    return (
      <Section title="حساب العميل" subtitle="بياناتك وخدماتك في مكان واحد">
        {session ? (
          <>
            <Card>
              <Txt style={styles.rowTitle}>{profile.name || session.user?.email}</Txt>
              <Txt style={styles.rowDesc}>{session.user?.email}</Txt>
              <Txt style={styles.rowDesc}>{profile.phone}</Txt>
              <Txt style={styles.rowDesc}>{profile.car}</Txt>
            </Card>
            <Button title="حجوزاتي" onPress={() => go('orders')} />
            <Button title="تسجيل الخروج" outline onPress={logout} />
          </>
        ) : (
          <>
            <Txt style={styles.note}>سجّل الدخول لمتابعة حجوزاتك وحفظ بياناتك.</Txt>
            <Button title="تسجيل الدخول / إنشاء حساب" onPress={() => go('auth')} />
          </>
        )}
        <Button title="تقييمات العملاء" outline onPress={() => go('reviews')} />
        <Button title="الدعم والمساعدة" outline onPress={() => go('support')} />
      </Section>
    );
  }

  function AuthScreen() {
    return (
      <Section title={authMode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب جديد'} subtitle="مرحبًا بك في Flash Car Care">
        <View style={styles.wrap}>
          <Choice label="دخول" active={authMode === 'login'} onPress={() => setAuthMode('login')} />
          <Choice label="حساب جديد" active={authMode === 'signup'} onPress={() => setAuthMode('signup')} />
        </View>

        {authMode === 'signup' && (
          <>
            <Field label="الاسم بالكامل" value={auth.name} onChangeText={v => setAuth(old => ({ ...old, name: v }))} />
            <Field label="رقم الهاتف" value={auth.phone} onChangeText={v => setAuth(old => ({ ...old, phone: v }))} keyboardType="phone-pad" />
          </>
        )}

        <Field label="البريد الإلكتروني" value={auth.email} onChangeText={v => setAuth(old => ({ ...old, email: v }))} keyboardType="email-address" autoCapitalize="none" />
        <Field label="كلمة المرور" value={auth.password} onChangeText={v => setAuth(old => ({ ...old, password: v }))} secureTextEntry />
        <Button title={busy ? 'انتظر...' : authMode === 'login' ? 'تسجيل الدخول' : 'إنشاء الحساب'} disabled={busy} onPress={signInOrUp} />
        <Txt style={styles.note}>قد يتطلب الحساب الجديد تأكيد البريد الإلكتروني وفق إعدادات Supabase.</Txt>
      </Section>
    );
  }

  // ============================================
  // OFFERS / REVIEWS / SUPPORT / TRACKING
  // ============================================

  function OffersScreen() {
    return (
      <Section title="عروض Flash" subtitle="عناية مميزة وعروض خاصة">
        <Card>
          <Txt style={styles.packageName}>عروض موسمية</Txt>
          <Txt style={styles.rowDesc}>تابعنا لمعرفة العروض المتاحة في منطقتك ومواعيدها.</Txt>
          <Button title="اسأل عن العروض الحالية" onPress={() => openWhatsApp('مرحبًا، ما العروض المتاحة حاليًا من Flash Car Care؟')} />
        </Card>
        <Button title="عرض الباقات" outline onPress={() => go('packages')} />
      </Section>
    );
  }

  function ReviewsScreen() {
    return (
      <Section title="تقييمات العملاء" subtitle="آراء وتجارب عملائنا">
        <Card>
          <Txt style={styles.rowTitle}>شاركنا تجربتك</Txt>
          <View style={styles.wrap}>
            {[1, 2, 3, 4, 5].map(n => (
              <Choice key={n} label={'★'.repeat(n)} active={rating === n} onPress={() => setRating(n)} />
            ))}
          </View>
          <Field label="اكتب تعليقك" value={reviewText} onChangeText={setReviewText} multiline />
          <Button title="إرسال التقييم" disabled={busy} onPress={submitReview} />
        </Card>

        {reviews.length ? reviews.map((item, i) => (
          <Card key={`${item.created_at}-${i}`}>
            <Txt style={styles.rowTitle}>{(item.customer_name || 'عميل').split(' ')[0]} ****</Txt>
            <Txt style={styles.stars}>{'★'.repeat(Number(item.rating || 0))}{'☆'.repeat(5 - Number(item.rating || 0))}</Txt>
            <Txt style={styles.rowDesc}>{item.comment}</Txt>
          </Card>
        )) : <Txt style={styles.empty}>لا توجد تقييمات منشورة حاليًا.</Txt>}
      </Section>
    );
  }

  function SupportScreen() {
    return (
      <Section title="الدعم والمساعدة" subtitle="فريق Flash Car Care معك">
        <Field label="اكتب استفسارك أو شكواك" value={supportText} onChangeText={setSupportText} multiline />
        <Button title="إرسال عبر واتساب" onPress={() => openWhatsApp(supportText || 'مرحبًا، أحتاج مساعدة من Flash Car Care.')} />
        <Button title="اتصال هاتفي" outline onPress={() => Linking.openURL(`tel:${PHONE}`)} />
        <Card>
          <Txt style={styles.whatsTitle}>نحن هنا لخدمتك</Txt>
          <Txt style={styles.whatsNumber}>{PHONE}</Txt>
        </Card>
      </Section>
    );
  }

  function TrackingScreen() {
    return (
      <Section title="تتبع الفني">
        <Txt style={styles.empty}>افتح حجوزاتك واختر طلبًا لعرض آخر موقع متاح للفني.</Txt>
        <Button title="العودة إلى حجوزاتي" onPress={() => go('orders')} />
      </Section>
    );
  }

  // ============================================
  // SCREEN ROUTER
  // ============================================

  function renderScreen() {
    switch (screen) {
      case 'home': return <HomeScreen />;
      case 'services': return <ServicesScreen />;
      case 'booking': return <BookingScreen />;
      case 'packages': return <PackagesScreen />;
      case 'orders': return <OrdersScreen />;
      case 'profile': return <ProfileScreen />;
      case 'auth': return <AuthScreen />;
      case 'offers': return <OffersScreen />;
      case 'reviews': return <ReviewsScreen />;
      case 'support': return <SupportScreen />;
      case 'tracking': return <TrackingScreen />;
      default: return <HomeScreen />;
    }
  }

  const navItems = [
    ['home', 'الرئيسية', '⌂'],
    ['services', 'خدماتنا', '✦'],
    ['booking', 'احجز الآن', '＋'],
    ['orders', 'حجوزاتي', '▤'],
    ['profile', 'حسابي', '●']
  ];

  // ============================================
  // APP LAYOUT
  // ============================================

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => go('home')}>
            <Txt style={styles.logo}>FLASH<Txt style={{ color: C.blue2 }}>✦</Txt></Txt>
            <Txt style={styles.logoSub}>CAR CARE</Txt>
          </TouchableOpacity>

          <View style={{ alignItems: 'flex-end' }}>
            <Txt style={styles.headerTitle}>{pageTitles[screen] || 'FLASH CAR CARE'}</Txt>
            <Txt style={styles.headerHint}>DRIVE CLEAN • DRIVE HAPPY</Txt>
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.blue2} colors={[C.blue]} />
          }
        >
          {renderScreen()}
          <View style={styles.footer}>
            <Txt style={styles.footerLogo}>FLASH CAR CARE</Txt>
            <Txt style={styles.footerText}>PREMIUM MOBILE CAR CARE</Txt>
            <Txt style={styles.footerText}>{PHONE}</Txt>
          </View>
        </ScrollView>

        <View style={styles.bottomNav}>
          {navItems.map(item => {
            const active = tab === item[0] || screen === item[0];
            return (
              <TouchableOpacity key={item[0]} onPress={() => go(item[0])} style={styles.navItem}>
                <Txt style={[styles.navIcon, active && styles.navIconActive]}>{item[2]}</Txt>
                <Txt style={[styles.navText, active && styles.navTextActive]}>{item[1]}</Txt>
              </TouchableOpacity>
            );
          })}
        </View>

        {busy && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={C.blue2} />
            <Txt style={styles.loadingText}>FLASH CAR CARE</Txt>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ============================================
// PREMIUM DESIGN SYSTEM
// ============================================

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 25 },

  text: { color: C.white, writingDirection: 'rtl' },

  header: {
    minHeight: 76, paddingHorizontal: 18, paddingVertical: 10,
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', borderBottomWidth: 1,
    borderBottomColor: C.line, backgroundColor: C.bg
  },
  logo: { color: C.white, fontSize: 25, fontWeight: '900', letterSpacing: 1.5 },
  logoSub: { color: C.blue2, fontSize: 9, letterSpacing: 4, textAlign: 'center', fontWeight: '900' },
  headerTitle: { color: C.white, fontSize: 15, fontWeight: '900' },
  headerHint: { color: C.muted, fontSize: 8, marginTop: 4, letterSpacing: 1.2 },

  hero: {
    marginTop: 16, minHeight: 390, borderRadius: 23,
    overflow: 'hidden', borderWidth: 1, borderColor: '#1C6CB2',
    justifyContent: 'flex-end', backgroundColor: C.panel
  },
  heroImage: { resizeMode: 'cover' },
  heroShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(3,9,20,0.65)'
  },
  heroContent: { padding: 20, alignItems: 'flex-end' },
  heroPill: {
    borderWidth: 1, borderColor: C.blue2, borderRadius: 30,
    paddingHorizontal: 12, paddingVertical: 7,
    backgroundColor: 'rgba(7,20,40,0.75)'
  },
  heroPillText: { color: C.blue2, fontSize: 9, letterSpacing: 1.4, fontWeight: '900' },
  heroTitle: {
    color: C.white, fontSize: 37, fontWeight: '900',
    textAlign: 'right', lineHeight: 49, marginTop: 16
  },
  heroDesc: {
    color: '#E1EAF7', textAlign: 'right', fontSize: 13,
    marginTop: 10, marginBottom: 8, lineHeight: 23
  },
  heroFoot: { flexDirection: 'row', alignItems: 'center', marginTop: 17 },
  heroDot: { width: 7, height: 7, borderRadius: 5, backgroundColor: C.gold, marginRight: 8 },
  heroFootText: { color: '#D8E5F6', fontSize: 10, letterSpacing: 1 },

  button: {
    backgroundColor: C.blue, borderRadius: 13, paddingVertical: 14,
    paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center',
    marginTop: 12, borderWidth: 1, borderColor: '#53B6FF'
  },
  buttonOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.blue2 },
  buttonSmall: { paddingVertical: 9 },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },

  quickGrid: {
    flexDirection: 'row-reverse', flexWrap: 'wrap',
    justifyContent: 'space-between', marginTop: 15
  },
  quick: {
    width: '31.5%', minHeight: 103, borderRadius: 16,
    borderWidth: 1, borderColor: C.line, backgroundColor: C.panel,
    alignItems: 'center', justifyContent: 'center', marginBottom: 9
  },
  quickIconBox: {
    width: 43, height: 43, borderRadius: 14,
    backgroundColor: '#102B49', borderWidth: 1, borderColor: '#1C5F9A',
    alignItems: 'center', justifyContent: 'center', marginBottom: 8
  },
  quickIcon: { color: C.blue2, fontSize: 24, fontWeight: '900' },
  quickText: { color: C.white, fontSize: 11, fontWeight: '800' },

  section: { marginTop: 25 },
  sectionTitle: { color: C.white, textAlign: 'right', fontSize: 21, fontWeight: '900' },
  subtitle: { color: C.muted, textAlign: 'right', fontSize: 12, marginTop: 5, marginBottom: 14 },

  serviceGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between' },
  serviceTile: {
    width: '48.5%', borderRadius: 15, overflow: 'hidden',
    backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, marginBottom: 10
  },
  serviceImage: { width: '100%', height: 112, backgroundColor: C.panel2 },
  serviceTileInfo: { padding: 10, alignItems: 'flex-end' },
  serviceTileTitle: { color: C.white, fontSize: 12, fontWeight: '900' },
  serviceTilePrice: { color: C.blue2, fontSize: 12, fontWeight: '900', marginTop: 6 },

  packageBanner: {
    marginTop: 19, borderRadius: 19, padding: 19,
    backgroundColor: '#102B49', borderWidth: 1, borderColor: C.blue,
    overflow: 'hidden', alignItems: 'flex-end'
  },
  packageBannerGlow: {
    position: 'absolute', width: 150, height: 150, borderRadius: 100,
    backgroundColor: '#155A9A', opacity: 0.35, top: -70, left: -35
  },
  packageBannerEyebrow: { color: C.gold, fontSize: 9, letterSpacing: 2, fontWeight: '900' },
  packageBannerTitle: { color: C.white, fontSize: 20, fontWeight: '900', marginTop: 9 },
  packageBannerDesc: { color: '#C1D5EB', fontSize: 12, marginTop: 7 },
  packageBannerLink: { color: C.blue2, fontSize: 12, fontWeight: '900', marginTop: 14 },

  card: {
    backgroundColor: C.panel, borderWidth: 1, borderColor: C.line,
    borderRadius: 16, padding: 15, marginTop: 11
  },
  divider: { height: 1, backgroundColor: C.line, marginVertical: 12 },

  serviceListCard: {
    flexDirection: 'row-reverse', alignItems: 'center',
    backgroundColor: C.panel, borderWidth: 1, borderColor: C.line,
    borderRadius: 15, padding: 9, marginBottom: 10
  },
  serviceListImage: { width: 91, height: 83, borderRadius: 11, backgroundColor: C.panel2 },
  serviceListInfo: { flex: 1, alignItems: 'flex-end', paddingHorizontal: 10 },
  rowTitle: { color: C.white, textAlign: 'right', fontSize: 14, fontWeight: '900' },
  rowDesc: { color: C.muted, textAlign: 'right', fontSize: 11, marginTop: 5, lineHeight: 19 },
  rowPrice: { color: C.blue2, textAlign: 'right', fontSize: 13, fontWeight: '900', marginTop: 7 },
  rowArrow: { color: C.blue2, fontSize: 27, marginHorizontal: 5 },
  muted: { color: C.muted, fontSize: 10 },

  packageCard: {
    backgroundColor: C.panel, borderWidth: 1, borderRadius: 16,
    padding: 16, marginBottom: 12
  },
  packageTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  packageName: { color: C.gold, fontSize: 16, fontWeight: '900', textAlign: 'right' },
  packagePrice: { color: C.gold, fontSize: 16, fontWeight: '900' },
  packageDetail: { color: C.muted, textAlign: 'right', marginTop: 8, fontSize: 12 },

  field: { marginTop: 13 },
  label: { color: '#DCEBFA', textAlign: 'right', fontSize: 12, fontWeight: '800', marginBottom: 7, marginTop: 10 },
  input: {
    minHeight: 48, borderWidth: 1, borderColor: '#294969',
    backgroundColor: C.input, borderRadius: 11, color: C.white,
    paddingHorizontal: 13, paddingVertical: 11, fontSize: 14
  },
  wrap: { flexDirection: 'row-reverse', flexWrap: 'wrap', marginTop: 5, marginBottom: 5 },
  choice: {
    borderWidth: 1, borderColor: '#30445E', backgroundColor: C.panel,
    paddingHorizontal: 11, paddingVertical: 10, borderRadius: 10,
    marginLeft: 7, marginBottom: 7
  },
  choiceActive: { borderColor: C.blue2, backgroundColor: '#102C4A' },
  choiceText: { color: '#D5E0ED', fontSize: 11, fontWeight: '800' },

  totalLabel: { color: C.muted, textAlign: 'center', fontSize: 12 },
  totalPrice: { color: C.gold, textAlign: 'center', fontSize: 29, fontWeight: '900', marginTop: 7 },
  note: { color: C.muted, fontSize: 11, textAlign: 'right', marginTop: 10, lineHeight: 20 },
  empty: { color: C.muted, textAlign: 'center', padding: 24, lineHeight: 24 },
  status: { color: C.green, fontSize: 11, fontWeight: '900' },
  stars: { color: C.gold, marginVertical: 7, fontSize: 17 },

  whatsCard: { borderColor: C.blueDark, marginTop: 20 },
  whatsTitle: { color: C.white, fontSize: 15, fontWeight: '900', textAlign: 'center' },
  whatsNumber: { color: C.blue2, fontSize: 22, fontWeight: '900', textAlign: 'center', marginTop: 8 },

  footer: { alignItems: 'center', paddingVertical: 28 },
  footerLogo: { color: C.blue2, fontSize: 17, fontWeight: '900', letterSpacing: 2 },
  footerText: { color: C.muted, fontSize: 9, letterSpacing: 1.4, marginTop: 6 },

  bottomNav: {
    flexDirection: 'row-reverse', backgroundColor: '#080F1B',
    borderTopWidth: 1, borderTopColor: C.line, paddingTop: 9, paddingBottom: 7
  },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navIcon: { color: '#91A3B9', fontSize: 21 },
  navIconActive: { color: C.blue2, fontSize: 24 },
  navText: { color: '#91A3B9', fontSize: 9, marginTop: 4, fontWeight: '700' },
  navTextActive: { color: C.blue2, fontWeight: '900' },

  loadingOverlay: {
    position: 'absolute', top: 0, bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(0,5,15,0.78)', alignItems: 'center', justifyContent: 'center'
  },
  loadingText: { color: C.blue2, fontSize: 11, fontWeight: '900', letterSpacing: 2, marginTop: 12 }
});
