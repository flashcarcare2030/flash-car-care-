
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  Linking,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  RefreshControl,
  KeyboardAvoidingView,
  Platform
} from 'react-native';

// ============================================
// FLASH CAR CARE — CUSTOMER APP
// Complete unified customer application
// ============================================

// Supabase public credentials only.
// Never put service_role keys inside a mobile app.

const SUPABASE_URL = 'https://jsekidhcvipsbqrnxqhy.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ITy4j3UciUamVHb4hwFauw_5dShbGiP';
const WHATSAPP = '201559232247';
const PHONE = '01559232247';

// ============================================
// PREMIUM BLACK & GOLD IDENTITY
// ============================================

const C = {
  bg: '#080A0D',
  panel: '#11151B',
  panel2: '#191F27',
  panel3: '#222A34',
  gold: '#D9B45B',
  gold2: '#F1D58A',
  goldDark: '#98752D',
  white: '#F8F7F3',
  muted: '#A0A5AD',
  line: '#34302A',
  green: '#42C98B',
  red: '#F07878',
  input: '#0D1117'
};

// ============================================
// SERVICES & PRICES
// ============================================

const SERVICES = [
  {
    name: 'غسيل خارجي',
    price: 250,
    icon: '🚘',
    desc: 'تنظيف الهيكل الخارجي والعناية بالمظهر'
  },
  {
    name: 'غسيل داخلي',
    price: 250,
    icon: '🧽',
    desc: 'تنظيف المقصورة والتابلوه والأرضيات'
  },
  {
    name: 'داخلي وخارجي',
    price: 350,
    icon: '✨',
    desc: 'تنظيف شامل من الداخل والخارج'
  },
  {
    name: 'غسيل عميق',
    price: 600,
    icon: '💎',
    desc: 'عناية أعمق بالمقاعد والأرضيات'
  },
  {
    name: 'تنظيف كيماوي',
    price: 900,
    icon: '🫧',
    desc: 'تنظيف متخصص بمواد مخصصة'
  },
  {
    name: 'تلميع يدوي',
    price: 750,
    icon: '🌟',
    desc: 'لمسات يدوية لتحسين المظهر'
  }
];

const PACKAGES = [
  {
    name: 'فضية',
    price: 600,
    detail: '4 غسلات خارجية',
    washes: 4,
    service: 'غسيل خارجي',
    color: '#C7CDD5'
  },
  {
    name: 'ذهبية',
    price: 1000,
    detail: '3 غسلات داخلية وخارجية',
    washes: 3,
    service: 'داخلي وخارجي',
    color: C.gold
  },
  {
    name: 'بلاتينية VIP',
    price: 1200,
    detail: '4 غسلات داخلية وخارجية',
    washes: 4,
    service: 'داخلي وخارجي',
    color: '#E9E5DA'
  }
];

const AREAS = [
  'التجمع الخامس',
  'مدينتي',
  'مصر الجديدة',
  'مدينة نصر',
  'منطقة أخرى'
];

const SLOTS = [
  '9 صباحًا - 11 صباحًا',
  '11 صباحًا - 1 ظهرًا',
  '1 ظهرًا - 3 عصرًا',
  '3 عصرًا - 5 مساءً'
];

const money = value =>
  `${Number(value || 0).toLocaleString('en-US')} جنيه`;

const today = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// ============================================
// SUPABASE API
// ============================================

async function api(path, options = {}, token) {
  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${token || SUPABASE_KEY}`,
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const response = await fetch(
    `${SUPABASE_URL}${path}`,
    {
      ...options,
      headers
    }
  );

  const bodyText = await response.text();

  let data = null;

  try {
    data = bodyText ? JSON.parse(bodyText) : null;
  } catch (_) {
    data = bodyText;
  }

  if (!response.ok) {
    throw new Error(
      data?.message ||
      data?.msg ||
      data?.hint ||
      data?.details ||
      bodyText ||
      `HTTP ${response.status}`
    );
  }

  return data;
}

// ============================================
// REUSABLE UI COMPONENTS
// ============================================

function Button({
  title,
  onPress,
  outline = false,
  disabled = false,
  small = false,
  style
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        outline && styles.buttonOutline,
        disabled && { opacity: 0.45 },
        small && { paddingVertical: 9 },
        style
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          outline && { color: C.gold },
          small && { fontSize: 12 }
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline,
  secureTextEntry,
  editable = true,
  autoCapitalize
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || label}
        placeholderTextColor="#707781"
        keyboardType={keyboardType || 'default'}
        multiline={multiline}
        secureTextEntry={secureTextEntry}
        editable={editable}
        autoCapitalize={autoCapitalize || 'sentences'}
        textAlign="right"
        style={[
          styles.input,
          multiline && {
            minHeight: 85,
            textAlignVertical: 'top'
          }
        ]}
      />
    </View>
  );
}

function Choice({ label, active, onPress }) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.choice,
        active && styles.choiceActive
      ]}
    >
      <Text
        style={[
          styles.choiceText,
          active && { color: C.gold2 }
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>

      {subtitle ? (
        <Text style={styles.subtitle}>{subtitle}</Text>
      ) : null}

      {children}
    </View>
  );
}

function Card({ children, style }) {
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

// ============================================
// MAIN APPLICATION
// ============================================

export default function App() {
  const [tab, setTab] = useState('home');
  const [screen, setScreen] = useState('home');

  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [session, setSession] = useState(null);

  const [authMode, setAuthMode] = useState('login');

  const [auth, setAuth] = useState({
    email: '',
    password: '',
    name: '',
    phone: ''
  });

  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    car: ''
  });

  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [selectedService, setSelectedService] =
    useState(SERVICES[0].name);

  const [selectedPackage, setSelectedPackage] =
    useState(null);

  const [carSize, setCarSize] = useState('سيدان');

  const [booking, setBooking] = useState({
    name: '',
    phone: '',
    car: '',
    area: AREAS[0],
    address: '',
    date: '',
    time: SLOTS[0],
    notes: '',
    payment: 'نقدي'
  });

  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [tracking, setTracking] = useState(null);
  const [supportText, setSupportText] = useState('');

  // ==========================================
  // PRICE CALCULATION
  // ==========================================

  const currentService = useMemo(
    () => SERVICES.find(
      item => item.name === selectedService
    ) || SERVICES[0],
    [selectedService]
  );

  const extraPrice = carSize === 'SUV / 4x4' ? 35 : 0;

  const total = selectedPackage
    ? selectedPackage.price + extraPrice
    : currentService.price + extraPrice;

  // ==========================================
  // PAGE TITLES
  // ==========================================

  const pageTitles = {
    home: 'الرئيسية',
    services: 'خدماتنا',
    booking: 'احجز خدمتك',
    packages: 'باقات الاشتراك',
    orders: 'حجوزاتي',
    profile: 'حسابي',
    offers: 'العروض',
    reviews: 'تقييمات العملاء',
    support: 'الدعم والمساعدة',
    tracking: 'تتبع الفني',
    auth: 'حساب العميل'
  };

  const pageTitle = pageTitles[screen] || 'FLASH CAR CARE';

  // ==========================================
  // SESSION EFFECTS
  // ==========================================

  useEffect(() => {
    if (session?.user) {
      const metadata = session.user.user_metadata || {};

      setProfile(old => ({
        ...old,
        name: metadata.full_name || old.name,
        phone: metadata.phone || old.phone
      }));
    }
  }, [session]);

  useEffect(() => {
    if (session?.access_token) {
      loadCustomerData();
    }
  }, [session]);

  useEffect(() => {
    loadReviews();
  }, []);

  // ==========================================
  // NAVIGATION
  // ==========================================

  function go(name) {
    setScreen(name);
    setTab(name);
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

  function setB(key, value) {
    setBooking(old => ({
      ...old,
      [key]: value
    }));
  }

  // ==========================================
  // WHATSAPP & MAP
  // ==========================================

  function openWhatsApp(message = 'مرحبًا Flash Car Care، أحتاج المساعدة.') {
    const url =
      `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

    Linking.openURL(url).catch(() => {
      Alert.alert('تعذر فتح واتساب');
    });
  }

  function openMap() {
    const destination =
      booking.address || booking.area;

    const url =
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(destination);

    Linking.openURL(url).catch(() => {
      Alert.alert('تعذر فتح الخريطة');
    });
  }

  // ==========================================
  // LOGIN & SIGNUP
  // ==========================================

  async function signInOrUp() {
    const email = auth.email.trim().toLowerCase();

    if (!email || !auth.password.trim()) {
      return Alert.alert(
        'بيانات ناقصة',
        'اكتب البريد الإلكتروني وكلمة المرور.'
      );
    }

    if (auth.password.length < 6) {
      return Alert.alert(
        'كلمة المرور',
        'كلمة المرور يجب ألا تقل عن 6 أحرف.'
      );
    }

    if (
      authMode === 'signup' &&
      (!auth.name.trim() || !auth.phone.trim())
    ) {
      return Alert.alert(
        'بيانات ناقصة',
        'اكتب الاسم ورقم الهاتف.'
      );
    }

    setBusy(true);

    try {
      if (authMode === 'signup') {
        const data = await api(
          '/auth/v1/signup',
          {
            method: 'POST',
            body: JSON.stringify({
              email,
              password: auth.password,
              data: {
                full_name: auth.name.trim(),
                phone: auth.phone.trim()
              }
            })
          }
        );

        if (data?.access_token) {
          setSession(data);

          setProfile({
            name: auth.name.trim(),
            phone: auth.phone.trim(),
            car: ''
          });

          go('home');
        } else {
          Alert.alert(
            'تم إنشاء الحساب',
            'راجع بريدك الإلكتروني لتأكيد الحساب إذا طُلب منك ذلك، ثم سجّل الدخول.'
          );

          setAuthMode('login');
        }
      } else {
        const data = await api(
          '/auth/v1/token?grant_type=password',
          {
            method: 'POST',
            body: JSON.stringify({
              email,
              password: auth.password
            })
          }
        );

        setSession(data);

        Alert.alert(
          'أهلًا بك',
          'تم تسجيل الدخول بنجاح.'
        );

        go('home');
      }
    } catch (error) {
      Alert.alert(
        'تعذر إتمام العملية',
        error.message
      );
    } finally {
      setBusy(false);
    }
  }

  // ==========================================
  // CUSTOMER BOOKINGS
  // ==========================================

  async function loadCustomerData() {
    if (!session?.access_token) return;

    const phone =
      profile.phone ||
      session.user?.user_metadata?.phone;

    if (!phone) {
      setBookings([]);
      return;
    }

    try {
      const rows = await api(
        `/rest/v1/bookings?select=*&phone=eq.${encodeURIComponent(phone)}&order=created_at.desc`,
        {},
        session.access_token
      );

      setBookings(rows || []);
    } catch (error) {
      setBookings([]);
    }
  }

  // ==========================================
  // REVIEWS
  // ==========================================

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

  async function submitReview() {
    if (!session?.access_token) {
      return Alert.alert(
        'يلزم تسجيل الدخول',
        'سجّل الدخول قبل إرسال تقييمك.'
      );
    }

    if (!reviewText.trim() || reviewText.trim().length < 3) {
      return Alert.alert(
        'اكتب تعليقك',
        'اكتب تعليقًا قصيرًا عن تجربتك.'
      );
    }

    setBusy(true);

    try {
      await api(
        '/rest/v1/customer_reviews',
        {
          method: 'POST',
          headers: {
            Prefer: 'return=minimal'
          },
          body: JSON.stringify({
            customer_name:
              profile.name ||
              session.user?.user_metadata?.full_name ||
              session.user?.email,
            rating,
            comment: reviewText.trim(),
            status: 'pending'
          })
        },
        session.access_token
      );

      setReviewText('');

      Alert.alert(
        'شكرًا لتقييمك',
        'تم استلام التقييم وسيظهر بعد مراجعة الإدارة.'
      );
    } catch (error) {
      Alert.alert(
        'تعذر إرسال التقييم',
        error.message
      );
    } finally {
      setBusy(false);
    }
  }

  // ==========================================
  // BOOKING SUBMISSION
  // ==========================================

  async function submitBooking() {
    const name = booking.name.trim();
    const phone = booking.phone.trim();
    const car = booking.car.trim();

    if (
      !name ||
      !phone ||
      !car ||
      !booking.date ||
      !booking.time ||
      !booking.area
    ) {
      return Alert.alert(
        'بيانات ناقصة',
        'أكمل الاسم ورقم الهاتف ونوع السيارة والمنطقة والتاريخ والموعد.'
      );
    }

    if (!/^[0-9+\s-]{8,20}$/.test(phone)) {
      return Alert.alert(
        'رقم غير صحيح',
        'راجع رقم الهاتف.'
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(booking.date)) {
      return Alert.alert(
        'تاريخ غير صحيح',
        'اكتب التاريخ بالصيغة YYYY-MM-DD.'
      );
    }

    const selectedDate = new Date(
      `${booking.date}T00:00:00`
    );

    if (
      Number.isNaN(selectedDate.getTime()) ||
      booking.date < today()
    ) {
      return Alert.alert(
        'تاريخ غير صحيح',
        'اختر تاريخًا اليوم أو بعده.'
      );
    }

    setBusy(true);

    const price = total;

    const serviceName = selectedPackage
      ? `الباقة ${selectedPackage.name}`
      : selectedService;

    const notes = [
      `حجم السيارة: ${carSize}`,
      `العنوان: ${booking.address || 'لم يحدد'}`,
      `طريقة الدفع: ${booking.payment}`,
      booking.notes.trim()
    ].filter(Boolean).join(' | ');

    try {
      // Uses the existing bookings table fields.
      // No assumed customer_user_id column is inserted.

      await api(
        '/rest/v1/bookings',
        {
          method: 'POST',
          headers: {
            Prefer: 'return=minimal'
          },
          body: JSON.stringify({
            customer_name: name,
            phone,
            car,
            area: booking.area,
            service: serviceName,
            booking_date: booking.date,
            booking_time: booking.time,
            price,
            notes,
            status: 'pending'
          })
        },
        session?.access_token
      );

      setProfile({
        name,
        phone,
        car
      });

      setBooking(old => ({
        ...old,
        name,
        phone,
        car
      }));

      Alert.alert(
        'تم استلام طلبك بنجاح',
        'طلب الحجز في انتظار تأكيد الموعد من فريق Flash Car Care.',
        [
          {
            text: 'إرسال التفاصيل على واتساب',
            onPress: () => {
              openWhatsApp(
                `طلب حجز جديد - Flash Car Care

الاسم: ${name}
الهاتف: ${phone}
السيارة: ${car}
الحجم: ${carSize}
الخدمة: ${serviceName}
السعر المبدئي: ${money(price)}
المنطقة: ${booking.area}
العنوان: ${booking.address}
التاريخ: ${booking.date}
الفترة: ${booking.time}
الدفع: ${booking.payment}
ملاحظات: ${booking.notes}`
              );
            }
          },
          {
            text: 'حسنًا',
            style: 'cancel'
          }
        ]
      );

      setSelectedPackage(null);

      go('home');

      if (session?.access_token) {
        loadCustomerData();
      }
    } catch (error) {
      Alert.alert(
        'لم يتم تسجيل الحجز',
        `${error.message}\nيمكنك التواصل معنا عبر واتساب.`
      );
    } finally {
      setBusy(false);
    }
  }

  // ==========================================
  // TRACKING
  // ==========================================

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
        Alert.alert(
          'التتبع غير متاح حاليًا',
          'سيظهر موقع الفني بعد بدء مشاركة موقعه من فريق التشغيل.'
        );
      }
    } catch (_) {
      Alert.alert(
        'التتبع غير متاح',
        'تأكد من تفعيل جدول التتبع وسياسات الوصول في قاعدة البيانات.'
      );
    } finally {
      setBusy(false);
    }
  }

  function openTrackingMap() {
    if (!tracking) return;

    const url =
      `https://www.google.com/maps?q=${tracking.latitude},${tracking.longitude}`;

    Linking.openURL(url).catch(() => {
      Alert.alert('تعذر فتح الخريطة');
    });
  }

  // ==========================================
  // REFRESH
  // ==========================================

  async function refresh() {
    setRefreshing(true);

    await Promise.all([
      loadCustomerData(),
      loadReviews()
    ]);

    setRefreshing(false);
  }

  // ==========================================
  // LOGOUT
  // ==========================================

  function logout() {
    Alert.alert(
      'تسجيل الخروج',
      'هل تريد تسجيل الخروج من حسابك؟',
      [
        {
          text: 'إلغاء',
          style: 'cancel'
        },
        {
          text: 'تسجيل الخروج',
          style: 'destructive',
          onPress: () => {
            setSession(null);
            setBookings([]);
            setTracking(null);

            setProfile({
              name: '',
              phone: '',
              car: ''
            });

            go('home');
          }
        }
      ]
    );
  }

  // ==========================================
  // BOTTOM NAVIGATION
  // ==========================================

  const navItems = [
    ['home', 'الرئيسية', '⌂'],
    ['services', 'خدماتنا', '✦'],
    ['booking', 'احجز الآن', '＋'],
    ['orders', 'حجوزاتي', '▤'],
    ['profile', 'حسابي', '●']
  ];

  // ==========================================
  // HOME SCREEN
  // ==========================================

  function HomeScreen() {
    return (
      <>
        <View style={styles.hero}>
          <Text style={styles.heroTag}>
            PREMIUM MOBILE CAR CARE
          </Text>

          <Text style={styles.heroTitle}>
            سيارتك تستحق
            {'\n'}
            <Text style={{ color: C.gold }}>
              عناية استثنائية
            </Text>
          </Text>

          <Text style={styles.heroDesc}>
            تجربة عناية احترافية لسيارتك حتى باب بيتك.
          </Text>

          <Button
            title="احجز خدمتك الآن  ←"
            onPress={() => go('booking')}
          />

          <Divider />

          <View style={styles.heroCar}>
            <Text style={{ fontSize: 65 }}>
              🚘
            </Text>

            <Text style={styles.heroCarText}>
              FLASH PREMIUM CARE
            </Text>

            <Text style={styles.heroSmall}>
              EXCELLENCE IN EVERY DETAIL
            </Text>
          </View>
        </View>

        <View style={styles.quickGrid}>
          {[
            ['booking', 'احجز الآن', '▣'],
            ['services', 'خدماتنا', '✧'],
            ['packages', 'باقاتنا', '♛'],
            ['offers', 'العروض', '٪'],
            ['reviews', 'التقييمات', '★'],
            ['support', 'الدعم', '☎']
          ].map(item => (
            <TouchableOpacity
              key={item[0]}
              onPress={() => go(item[0])}
              style={styles.quick}
            >
              <Text style={styles.quickIcon}>
                {item[2]}
              </Text>

              <Text style={styles.quickText}>
                {item[1]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Section
          title="خدمات فلاش المميزة"
          subtitle="عناية احترافية تناسب سيارتك"
        >
          <View style={styles.list}>
            {SERVICES.slice(0, 3).map(service => (
              <TouchableOpacity
                key={service.name}
                onPress={() => selectService(service.name)}
                style={styles.serviceRow}
              >
                <Text style={styles.rowArrow}>‹</Text>

                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>
                    {service.name}
                  </Text>

                  <Text style={styles.rowDesc}>
                    {service.desc}
                  </Text>

                  <Text style={styles.rowPrice}>
                    {money(service.price)}
                  </Text>
                </View>

                <Text style={styles.rowIcon}>
                  {service.icon}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button
            title="عرض جميع الخدمات"
            outline
            onPress={() => go('services')}
          />
        </Section>

        <Card style={styles.whatsCard}>
          <Text style={styles.whatsTitle}>
            تواصل مع Flash Car Care
          </Text>

          <Text style={styles.whatsNumber}>
            {PHONE}
          </Text>

          <Button
            title="ابدأ محادثة واتساب"
            onPress={() => openWhatsApp()}
          />
        </Card>
      </>
    );
  }

  // ==========================================
  // SERVICES SCREEN
  // ==========================================

  function ServicesScreen() {
    return (
      <Section
        title="خدماتنا"
        subtitle="اختار مستوى العناية المناسب لسيارتك"
      >
        <View style={styles.list}>
          {SERVICES.map(service => (
            <TouchableOpacity
              key={service.name}
              onPress={() => selectService(service.name)}
              style={styles.serviceRow}
            >
              <Text style={styles.rowArrow}>‹</Text>

              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>
                  {service.name}
                </Text>

                <Text style={styles.rowDesc}>
                  {service.desc}
                </Text>

                <Text style={styles.rowPrice}>
                  {money(service.price)}
                  <Text style={styles.muted}>
                    {' '}للسيدان
                  </Text>
                </Text>
              </View>

              <Text style={styles.rowIcon}>
                {service.icon}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.note}>
          يضاف 35 جنيهًا لسيارات SUV / 4x4.
        </Text>

        <Button
          title="احجز خدمتك"
          onPress={() => go('booking')}
        />
      </Section>
    );
  }

  // ==========================================
  // PACKAGES SCREEN
  // ==========================================

  function PackagesScreen() {
    return (
      <Section
        title="باقات الاشتراك"
        subtitle="قيمة أكبر وعناية مستمرة بسيارتك"
      >
        {PACKAGES.map(item => (
          <View
            key={item.name}
            style={[
              styles.packageCard,
              { borderColor: item.color }
            ]}
          >
            <View style={styles.packageHead}>
              <Text
                style={[
                  styles.packageName,
                  { color: item.color }
                ]}
              >
                {item.name === 'بلاتينية VIP' ? '♛ ' : '✦ '}
                {item.name}
              </Text>

              <Text style={styles.packagePrice}>
                {money(item.price)}
              </Text>
            </View>

            <Text style={styles.packageDetail}>
              {item.detail}
            </Text>

            <Text style={styles.packageDetail}>
              مدة الاشتراك: شهر واحد
            </Text>

            <Button
              title="اشترك الآن"
              small
              onPress={() => selectPackage(item)}
            />
          </View>
        ))}

        <Text style={styles.note}>
          يتم تأكيد الاشتراك وتفاصيل الدفع مع فريق Flash Car Care.
        </Text>
      </Section>
    );
  }

  // ==========================================
  // BOOKING SCREEN
  // ==========================================

  function BookingScreen() {
    return (
      <>
        <Section
          title="اختار الخدمة"
          subtitle="احجز كضيف أو من خلال حسابك"
        >
          <View style={styles.wrap}>
            {SERVICES.map(service => (
              <Choice
                key={service.name}
                label={`${service.name} • ${money(service.price)}`}
                active={
                  !selectedPackage &&
                  selectedService === service.name
                }
                onPress={() => {
                  setSelectedService(service.name);
                  setSelectedPackage(null);
                }}
              />
            ))}
          </View>

          <Text style={styles.label}>
            نوع السيارة
          </Text>

          <View style={styles.wrap}>
            <Choice
              label="سيدان"
              active={carSize === 'سيدان'}
              onPress={() => setCarSize('سيدان')}
            />

            <Choice
              label="SUV / 4x4 (+35 ج)"
              active={carSize === 'SUV / 4x4'}
              onPress={() => setCarSize('SUV / 4x4')}
            />
          </View>

          <Text style={styles.label}>
            الباقة (اختياري)
          </Text>

          <View style={styles.wrap}>
            {PACKAGES.map(item => (
              <Choice
                key={item.name}
                label={`${item.name} • ${money(item.price)}`}
                active={selectedPackage?.name === item.name}
                onPress={() => {
                  setSelectedPackage(
                    selectedPackage?.name === item.name
                      ? null
                      : item
                  );

                  if (selectedPackage?.name !== item.name) {
                    setSelectedService(item.service);
                  }
                }}
              />
            ))}
          </View>
        </Section>

        <Section
          title="بيانات الحجز"
          subtitle="أدخل بياناتك لتأكيد الطلب"
        >
          <Field
            label="الاسم بالكامل *"
            value={booking.name}
            onChangeText={v => setB('name', v)}
          />

          <Field
            label="رقم الموبايل / واتساب *"
            value={booking.phone}
            onChangeText={v => setB('phone', v)}
            keyboardType="phone-pad"
          />

          <Field
            label="نوع السيارة / الموديل *"
            value={booking.car}
            onChangeText={v => setB('car', v)}
            placeholder="مثال: تويوتا كورولا"
          />

          <Text style={styles.label}>
            المنطقة *
          </Text>

          <View style={styles.wrap}>
            {AREAS.map(area => (
              <Choice
                key={area}
                label={area}
                active={booking.area === area}
                onPress={() => setB('area', area)}
              />
            ))}
          </View>

          <Field
            label="العنوان / اسم الكمبوند"
            value={booking.address}
            onChangeText={v => setB('address', v)}
          />

          <Button
            title="فتح العنوان على الخريطة"
            outline
            small
            onPress={openMap}
          />

          <Field
            label="تاريخ الحجز (YYYY-MM-DD) *"
            value={booking.date}
            onChangeText={v => setB('date', v)}
            placeholder="2026-12-25"
          />

          <Text style={styles.label}>
            الفترة المناسبة *
          </Text>

          <View style={styles.wrap}>
            {SLOTS.map(slot => (
              <Choice
                key={slot}
                label={slot}
                active={booking.time === slot}
                onPress={() => setB('time', slot)}
              />
            ))}
          </View>

          <Text style={styles.label}>
            طريقة الدفع
          </Text>

          <View style={styles.wrap}>
            <Choice
              label="نقدي عند التنفيذ"
              active={booking.payment === 'نقدي'}
              onPress={() => setB('payment', 'نقدي')}
            />

            <Choice
              label="إلكتروني (يتم التأكيد)"
              active={booking.payment === 'إلكتروني'}
              onPress={() => setB('payment', 'إلكتروني')}
            />
          </View>

          <Field
            label="ملاحظات إضافية"
            value={booking.notes}
            onChangeText={v => setB('notes', v)}
            multiline
          />
        </Section>

        <Card>
          <Text style={styles.totalLabel}>
            السعر المبدئي
          </Text>

          <Text style={styles.totalPrice}>
            {money(total)}
          </Text>

          <Text style={styles.note}>
            السعر النهائي وأي إضافات يتم تأكيدها معك قبل التنفيذ.
          </Text>

          <Button
            title={
              busy
                ? 'جاري إرسال الطلب...'
                : 'تأكيد طلب الحجز'
            }
            disabled={busy}
            onPress={submitBooking}
          />
        </Card>
      </>
    );
  }

  // ==========================================
  // ORDERS SCREEN
  // ==========================================

  function OrdersScreen() {
    return (
      <Section
        title="حجوزاتي"
        subtitle="تابع طلبات خدماتك"
      >
        {!session ? (
          <>
            <Text style={styles.note}>
              يمكنك الحجز بدون حساب، لكن عرض سجل الحجوزات يحتاج تسجيل الدخول.
            </Text>

            <Button
              title="تسجيل الدخول"
              onPress={() => go('auth')}
            />
          </>
        ) : (
          <>
            {bookings.length === 0 ? (
              <Text style={styles.empty}>
                لا توجد حجوزات مرتبطة برقم هاتف حسابك حتى الآن.
              </Text>
            ) : (
              bookings.map(item => (
                <Card key={item.id}>
                  <View style={styles.packageHead}>
                    <Text style={styles.rowTitle}>
                      {item.service}
                    </Text>

                    <Text style={styles.status}>
                      {
                        item.status === 'done' ||
                        item.status === 'completed' ||
                        item.status === 'تم التنفيذ'
                          ? 'تم التنفيذ'
                          : item.status === 'confirmed' ||
                            item.status === 'مؤكد'
                          ? 'مؤكد'
                          : 'قيد المراجعة'
                      }
                    </Text>
                  </View>

                  <Divider />

                  <Text style={styles.rowDesc}>
                    التاريخ: {item.booking_date}
                  </Text>

                  <Text style={styles.rowDesc}>
                    الموعد: {item.booking_time}
                  </Text>

                  <Text style={styles.rowDesc}>
                    السيارة: {item.car}
                  </Text>

                  <Text style={styles.rowDesc}>
                    المنطقة: {item.area}
                  </Text>

                  <Text style={styles.rowPrice}>
                    {money(item.price)}
                  </Text>

                  <Button
                    title="تتبع الفني"
                    small
                    outline
                    onPress={() => loadTracking(item.id)}
                  />
                </Card>
              ))
            )}

            {tracking ? (
              <Card>
                <Text style={styles.rowTitle}>
                  آخر موقع للفني
                </Text>

                <Text style={styles.rowDesc}>
                  {tracking.employee_name || ''}
                </Text>

                <Text style={styles.rowDesc}>
                  آخر تحديث: {tracking.updated_at}
                </Text>

                <Button
                  title="فتح موقع الفني على الخريطة"
                  onPress={openTrackingMap}
                />
              </Card>
            ) : null}

            <Button
              title="تحديث الحجوزات"
              outline
              onPress={refresh}
            />
          </>
        )}
      </Section>
    );
  }

  // ==========================================
  // PROFILE SCREEN
  // ==========================================

  function ProfileScreen() {
    return (
      <Section
        title="حساب العميل"
        subtitle="بياناتك وخدماتك في مكان واحد"
      >
        {session ? (
          <>
            <Card>
              <Text style={styles.rowTitle}>
                {profile.name || session.user?.email}
              </Text>

              <Text style={styles.rowDesc}>
                {session.user?.email}
              </Text>

              <Text style={styles.rowDesc}>
                {profile.phone}
              </Text>

              <Text style={styles.rowDesc}>
                {profile.car}
              </Text>
            </Card>

            <Button
              title="حجوزاتي"
              onPress={() => go('orders')}
            />

            <Button
              title="تسجيل الخروج"
              outline
              onPress={logout}
            />
          </>
        ) : (
          <>
            <Text style={styles.note}>
              سجّل الدخول لمتابعة حجوزاتك وحفظ بياناتك.
            </Text>

            <Button
              title="تسجيل الدخول / إنشاء حساب"
              onPress={() => go('auth')}
            />
          </>
        )}

        <Button
          title="تقييمات العملاء"
          outline
          onPress={() => go('reviews')}
        />

        <Button
          title="الدعم والمساعدة"
          outline
          onPress={() => go('support')}
        />
      </Section>
    );
  }

  // ==========================================
  // AUTH SCREEN
  // ==========================================

  function AuthScreen() {
    return (
      <Section
        title={
          authMode === 'login'
            ? 'تسجيل الدخول'
            : 'إنشاء حساب جديد'
        }
        subtitle="مرحبًا بك في Flash Car Care"
      >
        <View style={styles.wrap}>
          <Choice
            label="دخول"
            active={authMode === 'login'}
            onPress={() => setAuthMode('login')}
          />

          <Choice
            label="حساب جديد"
            active={authMode === 'signup'}
            onPress={() => setAuthMode('signup')}
          />
        </View>

        {authMode === 'signup' ? (
          <>
            <Field
              label="الاسم بالكامل"
              value={auth.name}
              onChangeText={v =>
                setAuth(old => ({
                  ...old,
                  name: v
                }))
              }
            />

            <Field
              label="رقم الهاتف"
              value={auth.phone}
              onChangeText={v =>
                setAuth(old => ({
                  ...old,
                  phone: v
                }))
              }
              keyboardType="phone-pad"
            />
          </>
        ) : null}

        <Field
          label="البريد الإلكتروني"
          value={auth.email}
          onChangeText={v =>
            setAuth(old => ({
              ...old,
              email: v
            }))
          }
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Field
          label="كلمة المرور"
          value={auth.password}
          onChangeText={v =>
            setAuth(old => ({
              ...old,
              password: v
            }))
          }
          secureTextEntry
        />

        <Button
          title={
            busy
              ? 'انتظر...'
              : authMode === 'login'
              ? 'تسجيل الدخول'
              : 'إنشاء الحساب'
          }
          disabled={busy}
          onPress={signInOrUp}
        />

        <Text style={styles.note}>
          قد يتطلب الحساب الجديد تأكيد البريد الإلكتروني وفق إعدادات Supabase.
        </Text>
      </Section>
    );
  }

  // ==========================================
  // OFFERS SCREEN
  // ==========================================

  function OffersScreen() {
    return (
      <Section
        title="عروض Flash"
        subtitle="عناية مميزة وعروض خاصة"
      >
        <Card>
          <Text style={styles.packageName}>
            عروض موسمية
          </Text>

          <Text style={styles.rowDesc}>
            تابعنا لمعرفة العروض المتاحة في منطقتك ومواعيدها.
          </Text>

          <Button
            title="اسأل عن العروض الحالية"
            onPress={() =>
              openWhatsApp(
                'مرحبًا، ما العروض المتاحة حاليًا من Flash Car Care؟'
              )
            }
          />
        </Card>

        <Button
          title="عرض الباقات"
          outline
          onPress={() => go('packages')}
        />
      </Section>
    );
  }

  // ==========================================
  // REVIEWS SCREEN
  // ==========================================

  function ReviewsScreen() {
    return (
      <Section
        title="تقييمات العملاء"
        subtitle="آراء وتجارب عملائنا"
      >
        <Card>
          <Text style={styles.rowTitle}>
            شاركنا تجربتك
          </Text>

          <View style={styles.wrap}>
            {[1, 2, 3, 4, 5].map(number => (
              <Choice
                key={number}
                label={'★'.repeat(number)}
                active={rating === number}
                onPress={() => setRating(number)}
              />
            ))}
          </View>

          <Field
            label="اكتب تعليقك"
            value={reviewText}
            onChangeText={setReviewText}
            multiline
          />

          <Button
            title="إرسال التقييم"
            disabled={busy}
            onPress={submitReview}
          />
        </Card>

        {reviews.length > 0 ? (
          reviews.map((item, index) => (
            <Card key={`${item.created_at}-${index}`}>
              <Text style={styles.rowTitle}>
                {(item.customer_name || 'عميل').split(' ')[0]} ****
              </Text>

              <Text style={styles.stars}>
                {'★'.repeat(Number(item.rating || 0))}
                {'☆'.repeat(
                  5 - Number(item.rating || 0)
                )}
              </Text>

              <Text style={styles.rowDesc}>
                {item.comment}
              </Text>
            </Card>
          ))
        ) : (
          <Text style={styles.empty}>
            لا توجد تقييمات منشورة حاليًا.
          </Text>
        )}
      </Section>
    );
  }

  // ==========================================
  // SUPPORT SCREEN
  // ==========================================

  function SupportScreen() {
    return (
      <Section
        title="الدعم والمساعدة"
        subtitle="فريق Flash Car Care معك"
      >
        <Field
          label="اكتب استفسارك أو شكواك"
          value={supportText}
          onChangeText={setSupportText}
          multiline
        />

        <Button
          title="إرسال عبر واتساب"
          onPress={() =>
            openWhatsApp(
              supportText ||
              'مرحبًا، أحتاج مساعدة من Flash Car Care.'
            )
          }
        />

        <Button
          title="اتصال هاتفي"
          outline
          onPress={() =>
            Linking.openURL(`tel:${PHONE}`)
          }
        />

        <Card>
          <Text style={styles.whatsTitle}>
            نحن هنا لخدمتك
          </Text>

          <Text style={styles.whatsNumber}>
            {PHONE}
          </Text>
        </Card>
      </Section>
    );
  }

  // ==========================================
  // TRACKING SCREEN
  // ==========================================

  function TrackingScreen() {
    return (
      <Section title="تتبع الفني">
        <Text style={styles.empty}>
          افتح حجوزاتك واختر طلبًا لعرض آخر موقع متاح للفني.
        </Text>

        <Button
          title="العودة إلى حجوزاتي"
          onPress={() => go('orders')}
        />
      </Section>
    );
  }

  // ==========================================
  // SCREEN CONTENT
  // ==========================================

  function renderScreen() {
    switch (screen) {
      case 'home':
        return <HomeScreen />;

      case 'services':
        return <ServicesScreen />;

      case 'booking':
        return <BookingScreen />;

      case 'packages':
        return <PackagesScreen />;

      case 'orders':
        return <OrdersScreen />;

      case 'profile':
        return <ProfileScreen />;

      case 'auth':
        return <AuthScreen />;

      case 'offers':
        return <OffersScreen />;

      case 'reviews':
        return <ReviewsScreen />;

      case 'support':
        return <SupportScreen />;

      case 'tracking':
        return <TrackingScreen />;

      default:
        return <HomeScreen />;
    }
  }

  // ==========================================
  // APP LAYOUT
  // ==========================================

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={C.bg}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        {/* HEADER */}

        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => go('home')}
            activeOpacity={0.8}
          >
            <Text style={styles.logo}>
              FLASH
              <Text style={{ color: C.gold }}>
                ✦
              </Text>
            </Text>

            <Text style={styles.logoSub}>
              CAR CARE
            </Text>
          </TouchableOpacity>

          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.headerTitle}>
              {pageTitle}
            </Text>

            <Text style={styles.headerHint}>
              Drive Clean • Drive Happy
            </Text>
          </View>
        </View>

        {/* PAGE CONTENT */}

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={C.gold}
              colors={[C.gold]}
            />
          }
        >
          {renderScreen()}

          {/* FOOTER */}

          <View style={styles.footer}>
            <Text style={styles.footerLogo}>
              FLASH CAR CARE
            </Text>

            <Text style={styles.footerText}>
              PREMIUM MOBILE CAR CARE
            </Text>

            <Text style={styles.footerText}>
              {PHONE}
            </Text>
          </View>
        </ScrollView>

        {/* BOTTOM NAVIGATION */}

        <View style={styles.bottomNav}>
          {navItems.map(item => {
            const active =
              tab === item[0] ||
              screen === item[0];

            return (
              <TouchableOpacity
                key={item[0]}
                onPress={() => go(item[0])}
                style={styles.navItem}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.navIcon,
                    active && {
                      color: C.gold,
                      fontSize: 23
                    }
                  ]}
                >
                  {item[2]}
                </Text>

                <Text
                  style={[
                    styles.navText,
                    active && {
                      color: C.gold,
                      fontWeight: '900'
                    }
                  ]}
                >
                  {item[1]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* LOADING OVERLAY */}

        {busy ? (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator
              size="large"
              color={C.gold}
            />

            <Text style={styles.loadingText}>
              FLASH CAR CARE
            </Text>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ============================================
// COMPLETE PREMIUM STYLES
// ============================================

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg
  },

  scroll: {
    flex: 1
  },

  content: {
    paddingHorizontal: 16,
    paddingBottom: 25
  },

  header: {
    minHeight: 75,
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    backgroundColor: C.bg
  },

  logo: {
    color: C.white,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 1.5
  },

  logoSub: {
    color: C.gold,
    fontSize: 9,
    letterSpacing: 4,
    textAlign: 'center',
    fontWeight: '900'
  },

  headerTitle: {
    color: C.white,
    fontSize: 15,
    fontWeight: '900'
  },

  headerHint: {
    color: C.muted,
    fontSize: 9,
    marginTop: 4,
    letterSpacing: 0.5
  },

  hero: {
    marginTop: 16,
    padding: 20,
    minHeight: 355,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.goldDark
  },

  heroTag: {
    color: C.gold,
    fontSize: 10,
    letterSpacing: 2,
    textAlign: 'right',
    fontWeight: '800'
  },

  heroTitle: {
    color: C.white,
    fontSize: 30,
    fontWeight: '900',
    textAlign: 'right',
    lineHeight: 44,
    marginTop: 20
  },

  heroDesc: {
    color: '#D0D0CE',
    textAlign: 'right',
    fontSize: 13,
    marginVertical: 15,
    lineHeight: 23
  },

  heroCar: {
    marginTop: 15,
    alignItems: 'center',
    paddingTop: 15
  },

  heroCarText: {
    color: C.gold,
    fontSize: 11,
    letterSpacing: 3,
    fontWeight: '900',
    marginTop: 8
  },

  heroSmall: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 2,
    marginTop: 5
  },

  button: {
    backgroundColor: C.gold,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12
  },

  buttonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: C.gold
  },

  buttonText: {
    color: '#15130F',
    fontSize: 14,
    fontWeight: '900'
  },

  quickGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 15
  },

  quick: {
    width: '31.5%',
    minHeight: 96,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.panel,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 9
  },

  quickIcon: {
    color: C.gold,
    fontSize: 27,
    marginBottom: 7
  },

  quickText: {
    color: C.white,
    fontSize: 11,
    fontWeight: '800'
  },

  section: {
    marginTop: 25
  },

  sectionTitle: {
    color: C.white,
    textAlign: 'right',
    fontSize: 21,
    fontWeight: '900'
  },

  subtitle: {
    color: C.muted,
    textAlign: 'right',
    fontSize: 12,
    marginTop: 5,
    marginBottom: 14
  },

  card: {
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 16,
    padding: 15,
    marginTop: 11
  },

  divider: {
    height: 1,
    backgroundColor: C.line,
    marginVertical: 12
  },

  list: {
    marginTop: 6
  },

  serviceRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 15,
    padding: 14,
    marginBottom: 10
  },

  rowIcon: {
    fontSize: 30,
    marginLeft: 12
  },

  rowArrow: {
    color: C.gold,
    fontSize: 27,
    marginRight: 5,
    marginLeft: 9
  },

  rowTitle: {
    color: C.white,
    textAlign: 'right',
    fontSize: 15,
    fontWeight: '900'
  },

  rowDesc: {
    color: C.muted,
    textAlign: 'right',
    fontSize: 11,
    marginTop: 5,
    lineHeight: 19
  },

  rowPrice: {
    color: C.gold,
    textAlign: 'right',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 7
  },

  muted: {
    color: C.muted,
    fontSize: 10
  },

  packageCard: {
    backgroundColor: C.panel,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12
  },

  packageHead: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center'
  },

  packageName: {
    color: C.gold,
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'right'
  },

  packagePrice: {
    color: C.gold,
    fontSize: 17,
    fontWeight: '900'
  },

  packageDetail: {
    color: C.muted,
    textAlign: 'right',
    marginTop: 8,
    fontSize: 12
  },

  field: {
    marginTop: 13
  },

  label: {
    color: '#E6E0D2',
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 7,
    marginTop: 10
  },

  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#403A2D',
    backgroundColor: C.input,
    borderRadius: 11,
    color: C.white,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14
  },

  wrap: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    marginTop: 5,
    marginBottom: 5
  },

  choice: {
    borderWidth: 1,
    borderColor: '#48423A',
    backgroundColor: C.panel,
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderRadius: 10,
    marginLeft: 7,
    marginBottom: 7
  },

  choiceActive: {
    borderColor: C.gold,
    backgroundColor: '#292317'
  },

  choiceText: {
    color: '#D5D5D0',
    fontSize: 11,
    fontWeight: '800'
  },

  totalLabel: {
    color: C.muted,
    textAlign: 'center',
    fontSize: 12
  },

  totalPrice: {
    color: C.gold,
    textAlign: 'center',
    fontSize: 29,
    fontWeight: '900',
    marginTop: 7
  },

  note: {
    color: C.muted,
    fontSize: 11,
    textAlign: 'right',
    marginTop: 10,
    lineHeight: 20
  },

  empty: {
    color: C.muted,
    textAlign: 'center',
    padding: 24,
    lineHeight: 24
  },

  status: {
    color: C.green,
    fontSize: 11,
    fontWeight: '900'
  },

  stars: {
    color: C.gold,
    marginVertical: 7,
    fontSize: 17
  },

  whatsCard: {
    borderColor: C.goldDark,
    marginTop: 20
  },

  whatsTitle: {
    color: C.white,
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center'
  },

  whatsNumber: {
    color: C.gold,
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 8
  },

  footer: {
    alignItems: 'center',
    paddingVertical: 28
  },

  footerLogo: {
    color: C.gold,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 2
  },

  footerText: {
    color: C.muted,
    fontSize: 9,
    letterSpacing: 1.4,
    marginTop: 6
  },

  bottomNav: {
    flexDirection: 'row-reverse',
    backgroundColor: '#090B0E',
    borderTopWidth: 1,
    borderTopColor: C.line,
    paddingTop: 9,
    paddingBottom: 7
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },

  navIcon: {
    color: '#A8A8A2',
    fontSize: 21
  },

  navText: {
    color: '#A8A8A2',
    fontSize: 9,
    marginTop: 4,
    fontWeight: '700'
  },

  loadingOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center'
  },

  loadingText: {
    color: C.gold,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 12
  }
});
