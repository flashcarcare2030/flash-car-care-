
import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  StyleSheet, StatusBar, ImageBackground, Alert,
  Linking, KeyboardAvoidingView, Platform
} from 'react-native';

const GOLD = '#D6B45C';
const BG = '#08090B';
const CARD = '#17191D';
const MUTED = '#999999';
const PHONE = '201559232247';

const SERVICES = [
  { name: 'غسيل خارجي', price: 250, icon: '✦' },
  { name: 'غسيل داخلي', price: 250, icon: '◈' },
  { name: 'داخلي وخارجي', price: 350, icon: '✧' },
  { name: 'غسيل عميق', price: 600, icon: '◆' },
  { name: 'تنظيف كيماوي', price: 900, icon: '❖' },
  { name: 'تلميع يدوي', price: 750, icon: '✺' }
];

const PACKAGES = [
  { name: 'الباقة الفضية', price: 600, detail: '4 غسلات خارجية', color: '#BEC5D0' },
  { name: 'الباقة الذهبية', price: 1000, detail: '3 غسلات داخلية وخارجية', color: GOLD },
  { name: 'الباقة البلاتينية VIP', price: 1200, detail: '4 غسلات داخلية وخارجية', color: '#E5E5E5' }
];

const AREAS = [
  'التجمع الخامس',
  'مدينتي',
  'مصر الجديدة',
  'مدينة نصر',
  'أخرى'
];

const TIMES = [
  '9 صباحاً - 11 صباحاً',
  '11 صباحاً - 1 ظهراً',
  '1 ظهراً - 3 عصراً',
  '3 عصراً - 5 مساءً'
];

export default function App() {
  const [tab, setTab] = useState('home');
  const [car, setCar] = useState('سيدان');
  const [service, setService] = useState('غسيل خارجي');
  const [pack, setPack] = useState(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [carModel, setCarModel] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');

  const [payment, setPayment] = useState('نقدي عند تقديم الخدمة');
  const [bookingHistory, setBookingHistory] = useState([]);
  const [savedName, setSavedName] = useState('');
  const [savedPhone, setSavedPhone] = useState('');
  const [savedCar, setSavedCar] = useState('');
  const [savedAddress, setSavedAddress] = useState('');

  const [loginMode, setLoginMode] = useState(false);

  const current = SERVICES.find(x => x.name === service);
  const extra = car === 'SUV / 4x4' ? 35 : 0;
  const total = pack ? pack.price : (current.price + extra);

  const selectService = item => {
    setService(item.name);
    setPack(null);
  };

  const selectPackage = item => {
    setPack(item);
  };

  const openWhatsApp = async message => {
    const url = `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('تنبيه', 'تعذر فتح واتساب.');
    }
  };

  const startBooking = () => {
    setPack(null);
    setTab('booking');
  };

  const submitBooking = () => {
    if (!name.trim() || !phone.trim() || !carModel.trim()) {
      Alert.alert('بيانات ناقصة', 'من فضلك أدخل الاسم ورقم الهاتف وموديل السيارة.');
      return;
    }

    if (!area || !address.trim() || !date.trim() || !time) {
      Alert.alert('بيانات الحجز', 'أكمل المنطقة والعنوان والتاريخ والموعد.');
      return;
    }

    const booking = {
      id: Date.now().toString(),
      name,
      phone,
      carModel,
      car,
      service: pack ? pack.name : service,
      price: total,
      date,
      time,
      area,
      address,
      payment,
      status: 'في انتظار التأكيد'
    };

    setBookingHistory(old => [booking, ...old]);

    setSavedName(name);
    setSavedPhone(phone);
    setSavedCar(carModel);
    setSavedAddress(address);

    const message =
`طلب حجز جديد - FLASH CAR CARE

العميل: ${name}
الهاتف: ${phone}
السيارة: ${carModel}
الفئة: ${car}

الخدمة: ${booking.service}
السعر: ${total} جنيه

المنطقة: ${area}
العنوان: ${address}
التاريخ: ${date}
الموعد: ${time}

طريقة الدفع: ${payment}
ملاحظات: ${notes || 'لا يوجد'}

برجاء تأكيد الحجز.`;

    Alert.alert(
      'تأكيد الطلب',
      'تم تجهيز بيانات الحجز. اضغط متابعة لإرسال الطلب عبر واتساب.',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'متابعة واتساب',
          onPress: () => openWhatsApp(message)
        }
      ]
    );
  };

  const Header = () => (
    <View style={styles.header}>
      <View>
        <Text style={styles.logo}>FLASH</Text>
        <Text style={styles.logoSub}>CAR CARE</Text>
      </View>
      <TouchableOpacity
        style={styles.profileButton}
        onPress={() => setTab('profile')}
      >
        <Text style={styles.profileIcon}>♙</Text>
      </TouchableOpacity>
    </View>
  );

  const SectionTitle = ({ title, subtitle }) => (
    <View style={styles.sectionTitleBox}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {!!subtitle && <Text style={styles.muted}>{subtitle}</Text>}
    </View>
  );

  const HomeScreen = () => (
    <>
      <ImageBackground
        source={{
          uri: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1000'
        }}
        style={styles.hero}
        imageStyle={{ borderRadius: 22 }}
      >
        <View style={styles.heroOverlay}>
          <Text style={styles.heroSmall}>THE ART OF CAR CARE</Text>
          <Text style={styles.heroTitle}>
            سيارتك تستحق{'\n'}عناية استثنائية
          </Text>
          <Text style={styles.heroDesc}>
            تجربة عناية فاخرة حتى باب منزلك
          </Text>
          <TouchableOpacity style={styles.goldButton} onPress={startBooking}>
            <Text style={styles.goldButtonText}>احجز الآن ←</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>

      <View style={styles.section}>
        <SectionTitle
          title="لماذا FLASH؟"
          subtitle="معايير مختلفة للعناية بسيارتك"
        />
        <View style={styles.featureGrid}>
          {[
            ['✦', 'جودة احترافية'],
            ['⌖', 'خدمة عند بابك'],
            ['◈', 'مواد متخصصة'],
            ['✓', 'اهتمام بالتفاصيل']
          ].map(x => (
            <View style={styles.feature} key={x[1]}>
              <Text style={styles.featureIcon}>{x[0]}</Text>
              <Text style={styles.featureText}>{x[1]}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionTitle title="اختر سيارتك" subtitle="يتم حساب السعر تلقائياً" />
        <View style={styles.row}>
          {['سيدان', 'SUV / 4x4'].map(x => (
            <TouchableOpacity
              key={x}
              style={[styles.carCard, car === x && styles.activeCard]}
              onPress={() => setCar(x)}
            >
              <Text style={styles.carIcon}>🚘</Text>
              <Text style={styles.whiteBold}>{x}</Text>
              <Text style={styles.mutedSmall}>
                {x === 'سيدان' ? 'السعر الأساسي' : '+35 جنيه'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionTitle title="خدماتنا" subtitle="عناية متكاملة لكل جزء من سيارتك" />
        <View style={styles.grid}>
          {SERVICES.map(item => (
            <TouchableOpacity
              key={item.name}
              style={[
                styles.serviceCard,
                service === item.name && !pack && styles.activeCard
              ]}
              onPress={() => selectService(item)}
            >
              <Text style={styles.serviceIcon}>{item.icon}</Text>
              <Text style={styles.whiteBold}>{item.name}</Text>
              <Text style={styles.price}>{item.price + extra} جنيه</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionTitle title="باقات الاشتراك" subtitle="وفر أكثر مع FLASH" />
        {PACKAGES.map(item => (
          <TouchableOpacity
            key={item.name}
            style={[
              styles.packageCard,
              pack?.name === item.name && styles.activeCard
            ]}
            onPress={() => selectPackage(item)}
          >
            <View style={styles.packageRow}>
              <View>
                <Text style={[styles.packageName, { color: item.color }]}>
                  {item.name}
                </Text>
                <Text style={styles.mutedSmall}>{item.detail}</Text>
              </View>
              <Text style={styles.price}>{item.price} ج</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.bookingBox}>
        <Text style={styles.bookingTitle}>اختيارك جاهز؟</Text>
        <Text style={styles.muted}>ابدأ حجز خدمتك الآن</Text>
        <Text style={styles.totalPrice}>{total} جنيه</Text>
        <TouchableOpacity style={styles.goldButton} onPress={startBooking}>
          <Text style={styles.goldButtonText}>استكمال الحجز ←</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const BookingScreen = () => (
    <View style={styles.section}>
      <SectionTitle
        title="احجز خدمتك"
        subtitle="أدخل بياناتك وحدد الموعد المناسب"
      />

      <Text style={styles.label}>بيانات العميل</Text>
      <TextInput
        style={styles.input}
        placeholder="الاسم بالكامل"
        placeholderTextColor={MUTED}
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="رقم الهاتف"
        placeholderTextColor={MUTED}
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <Text style={styles.label}>بيانات السيارة</Text>
      <TextInput
        style={styles.input}
        placeholder="موديل السيارة (مثال: Toyota Corolla)"
        placeholderTextColor={MUTED}
        value={carModel}
        onChangeText={setCarModel}
      />

      <View style={styles.row}>
        {['سيدان', 'SUV / 4x4'].map(x => (
          <TouchableOpacity
            key={x}
            style={[styles.choice, car === x && styles.activeCard]}
            onPress={() => setCar(x)}
          >
            <Text style={styles.whiteBold}>{x}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>الخدمة</Text>
      {SERVICES.map(item => (
        <TouchableOpacity
          key={item.name}
          style={[styles.choice, service === item.name && !pack && styles.activeCard]}
          onPress={() => selectService(item)}
        >
          <View style={styles.packageRow}>
            <Text style={styles.whiteBold}>{item.name}</Text>
            <Text style={styles.price}>{item.price + extra} جنيه</Text>
          </View>
        </TouchableOpacity>
      ))}

      <Text style={styles.label}>الباقات</Text>
      {PACKAGES.map(item => (
        <TouchableOpacity
          key={item.name}
          style={[styles.choice, pack?.name === item.name && styles.activeCard]}
          onPress={() => selectPackage(item)}
        >
          <View style={styles.packageRow}>
            <Text style={styles.whiteBold}>{item.name}</Text>
            <Text style={styles.price}>{item.price} جنيه</Text>
          </View>
        </TouchableOpacity>
      ))}

      <Text style={styles.label}>المنطقة</Text>
      <View style={styles.grid}>
        {AREAS.map(x => (
          <TouchableOpacity
            key={x}
            style={[styles.choice, area === x && styles.activeCard]}
            onPress={() => setArea(x)}
          >
            <Text style={styles.whiteBold}>{x}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>العنوان بالتفصيل</Text>
      <TextInput
        style={styles.input}
        placeholder="الشارع - رقم العمارة - العلامة المميزة"
        placeholderTextColor={MUTED}
        value={address}
        onChangeText={setAddress}
      />

      <Text style={styles.label}>تاريخ الحجز</Text>
      <TextInput
        style={styles.input}
        placeholder="مثال: 25-12-2026"
        placeholderTextColor={MUTED}
        value={date}
        onChangeText={setDate}
      />

      <Text style={styles.label}>الموعد المتاح</Text>
      {TIMES.map(x => (
        <TouchableOpacity
          key={x}
          style={[styles.choice, time === x && styles.activeCard]}
          onPress={() => setTime(x)}
        >
          <Text style={styles.whiteBold}>{x}</Text>
        </TouchableOpacity>
      ))}

      <Text style={styles.label}>طريقة الدفع</Text>
      {['نقدي عند تقديم الخدمة', 'دفع إلكتروني'].map(x => (
        <TouchableOpacity
          key={x}
          style={[styles.choice, payment === x && styles.activeCard]}
          onPress={() => setPayment(x)}
        >
          <Text style={styles.whiteBold}>
            {payment === x ? '✓ ' : ''}{x}
          </Text>
        </TouchableOpacity>
      ))}

      <Text style={styles.label}>ملاحظات إضافية</Text>
      <TextInput
        style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
        placeholder="أي تفاصيل إضافية..."
        placeholderTextColor={MUTED}
        multiline
        value={notes}
        onChangeText={setNotes}
      />

      <View style={styles.bookingBox}>
        <Text style={styles.whiteBold}>إجمالي الطلب</Text>
        <Text style={styles.totalPrice}>{total} جنيه</Text>
        <TouchableOpacity style={styles.goldButton} onPress={submitBooking}>
          <Text style={styles.goldButtonText}>تأكيد وإرسال الحجز</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const HistoryScreen = () => (
    <View style={styles.section}>
      <SectionTitle title="حجوزاتي" subtitle="تابع طلباتك السابقة والحالية" />
      {bookingHistory.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.featureIcon}>◈</Text>
          <Text style={styles.whiteBold}>لا توجد حجوزات حتى الآن</Text>
          <Text style={styles.muted}>ابدأ أول تجربة مع FLASH</Text>
          <TouchableOpacity style={styles.goldButton} onPress={startBooking}>
            <Text style={styles.goldButtonText}>احجز الآن</Text>
          </TouchableOpacity>
        </View>
      ) : (
        bookingHistory.map(item => (
          <View key={item.id} style={styles.historyCard}>
            <View style={styles.packageRow}>
              <Text style={styles.price}>{item.price} جنيه</Text>
              <Text style={styles.whiteBold}>{item.service}</Text>
            </View>
            <Text style={styles.muted}>السيارة: {item.carModel}</Text>
            <Text style={styles.muted}>التاريخ: {item.date}</Text>
            <Text style={styles.muted}>الموعد: {item.time}</Text>
            <Text style={styles.status}>{item.status}</Text>
            <TouchableOpacity
              style={styles.outlineButton}
              onPress={() => openWhatsApp(
                `أريد متابعة حالة حجزي رقم ${item.id} باسم ${item.name}`
              )}
            >
              <Text style={styles.price}>متابعة الحجز عبر واتساب</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </View>
  );

  const ProfileScreen = () => (
    <View style={styles.section}>
      <SectionTitle title="حسابي" subtitle="بياناتك المحفوظة في هذا الجهاز" />

      <View style={styles.profileCard}>
        <Text style={styles.logo}>FLASH</Text>
        <Text style={styles.muted}>CUSTOMER PROFILE</Text>
      </View>

      <Text style={styles.label}>الاسم</Text>
      <TextInput
        style={styles.input}
        placeholder="اسم العميل"
        placeholderTextColor={MUTED}
        value={savedName}
        onChangeText={setSavedName}
      />

      <Text style={styles.label}>رقم الهاتف</Text>
      <TextInput
        style={styles.input}
        placeholder="رقم الهاتف"
        placeholderTextColor={MUTED}
        keyboardType="phone-pad"
        value={savedPhone}
        onChangeText={setSavedPhone}
      />

      <Text style={styles.label}>السيارة</Text>
      <TextInput
        style={styles.input}
        placeholder="موديل السيارة"
        placeholderTextColor={MUTED}
        value={savedCar}
        onChangeText={setSavedCar}
      />

      <Text style={styles.label}>العنوان المحفوظ</Text>
      <TextInput
        style={styles.input}
        placeholder="العنوان"
        placeholderTextColor={MUTED}
        value={savedAddress}
        onChangeText={setSavedAddress}
      />

      <TouchableOpacity
        style={styles.goldButton}
        onPress={() => Alert.alert('تم', 'تم تحديث البيانات على الشاشة.') }
      >
        <Text style={styles.goldButtonText}>حفظ البيانات</Text>
      </TouchableOpacity>

      <View style={styles.historyCard}>
        <Text style={styles.whiteBold}>الاشتراكات</Text>
        <Text style={styles.muted}>تابع رصيد غسلاتك بعد ربط حسابك بالنظام.</Text>
        <Text style={styles.price}>رصيد الغسلات: يظهر بعد الربط</Text>
      </View>

      <TouchableOpacity
        style={styles.outlineButton}
        onPress={() => openWhatsApp('مرحباً، أحتاج مساعدة من خدمة عملاء Flash Car Care')}
      >
        <Text style={styles.price}>التواصل مع خدمة العملاء</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={BG} />

      <Header />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {tab === 'home' && <HomeScreen />}
        {tab === 'booking' && <BookingScreen />}
        {tab === 'history' && <HistoryScreen />}
        {tab === 'profile' && <ProfileScreen />}

        <View style={styles.footer}>
          <Text style={styles.logo}>FLASH</Text>
          <Text style={styles.footerText}>PREMIUM CAR CARE EXPERIENCE</Text>
          <Text style={styles.price}>01559232247</Text>
          <Text style={styles.mutedSmall}>© FLASH CAR CARE 2026</Text>
        </View>
      </ScrollView>

      <View style={styles.bottomNav}>
        {[
          ['home', '⌂', 'الرئيسية'],
          ['booking', '＋', 'حجز'],
          ['history', '◷', 'حجوزاتي'],
          ['profile', '♙', 'حسابي']
        ].map(item => (
          <TouchableOpacity
            key={item[0]}
            style={styles.navItem}
            onPress={() => setTab(item[0])}
          >
            <Text style={[styles.navIcon, tab === item[0] && styles.navActive]}>
              {item[1]}
            </Text>
            <Text style={[styles.navText, tab === item[0] && styles.navActive]}>
              {item[2]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },

  header: {
    paddingTop: 38,
    paddingHorizontal: 22,
    paddingBottom: 18,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  logo: {
    color: GOLD,
    fontSize: 31,
    fontWeight: '900',
    letterSpacing: 5,
    textAlign: 'center'
  },
  logoSub: {
    color: '#FFFFFF',
    fontSize: 10,
    letterSpacing: 7,
    textAlign: 'center'
  },
  profileButton: {
    borderWidth: 1,
    borderColor: GOLD,
    width: 43,
    height: 43,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  profileIcon: { color: GOLD, fontSize: 23 },

  hero: {
    height: 330,
    marginHorizontal: 16,
    justifyContent: 'flex-end',
    backgroundColor: '#222'
  },
  heroOverlay: {
    backgroundColor: 'rgba(0,0,0,0.65)',
    padding: 21,
    borderRadius: 22
  },
  heroSmall: {
    color: GOLD,
    fontSize: 10,
    letterSpacing: 3,
    marginBottom: 10
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '900',
    textAlign: 'right',
    lineHeight: 42
  },
  heroDesc: {
    color: '#DDD',
    textAlign: 'right',
    marginTop: 10
  },

  section: { paddingHorizontal: 18, marginTop: 30 },
  sectionTitleBox: { marginBottom: 17 },
  sectionTitle: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'right'
  },
  muted: {
    color: MUTED,
    fontSize: 13,
    textAlign: 'right',
    marginTop: 7
  },
  mutedSmall: { color: MUTED, fontSize: 11, marginTop: 6 },
  label: {
    color: GOLD,
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 20,
    marginBottom: 10,
    fontSize: 14
  },

  row: { flexDirection: 'row-reverse', gap: 12 },
  carCard: {
    flex: 1,
    backgroundColor: CARD,
    padding: 18,
    alignItems: 'center',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#303238'
  },
  carIcon: { fontSize: 28, marginBottom: 8 },
  whiteBold: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right'
  },

  featureGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10 },
  feature: {
    width: '48%',
    backgroundColor: CARD,
    padding: 18,
    borderRadius: 13,
    alignItems: 'center'
  },
  featureIcon: { color: GOLD, fontSize: 25, marginBottom: 8 },
  featureText: { color: '#FFF', fontSize: 12 },

  grid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10
  },
  serviceCard: {
    width: '48%',
    minHeight: 125,
    padding: 15,
    borderRadius: 15,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: '#303238'
  },
  serviceIcon: { color: GOLD, fontSize: 24, textAlign: 'right' },
  price: {
    color: GOLD,
    fontWeight: 'bold',
    fontSize: 15,
    textAlign: 'right',
    marginTop: 9
  },
  activeCard: {
    borderColor: GOLD,
    backgroundColor: '#292315'
  },

  packageCard: {
    backgroundColor: CARD,
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#303238'
  },
  packageRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  packageName: {
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'right'
  },

  bookingBox: {
    margin: 18,
    marginTop: 30,
    padding: 22,
    backgroundColor: '#191A1C',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#69552B',
    alignItems: 'stretch'
  },
  bookingTitle: {
    color: GOLD,
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  totalPrice: {
    color: GOLD,
    fontSize: 27,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 15
  },

  goldButton: {
    backgroundColor: GOLD,
    padding: 15,
    borderRadius: 11,
    marginTop: 17,
    alignItems: 'center'
  },
  goldButtonText: {
    color: BG,
    fontSize: 15,
    fontWeight: 'bold'
  },

  input: {
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: '#36383E',
    borderRadius: 11,
    color: '#FFF',
    padding: 14,
    textAlign: 'right',
    fontSize: 14,
    marginBottom: 9
  },
  choice: {
    backgroundColor: CARD,
    padding: 15,
    borderRadius: 11,
    marginBottom: 9,
    borderWidth: 1,
    borderColor: '#303238'
  },

  historyCard: {
    backgroundColor: CARD,
    borderRadius: 15,
    padding: 17,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#303238'
  },
  status: {
    color: '#E8C76F',
    textAlign: 'right',
    marginTop: 12,
    fontWeight: 'bold'
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: GOLD,
    borderRadius: 10,
    padding: 12,
    marginTop: 14,
    alignItems: 'center'
  },
  empty: {
    backgroundColor: CARD,
    padding: 25,
    borderRadius: 16,
    alignItems: 'center'
  },
  profileCard: {
    backgroundColor: CARD,
    padding: 25,
    borderRadius: 17,
    alignItems: 'center',
    marginBottom: 15
  },

  footer: { alignItems: 'center', padding: 30 },
  footerText: {
    color: MUTED,
    fontSize: 9,
    letterSpacing: 2,
    marginVertical: 10
  },

  bottomNav: {
    flexDirection: 'row-reverse',
    backgroundColor: '#141518',
    borderTopWidth: 1,
    borderTopColor: '#34302A',
    paddingVertical: 10,
    paddingBottom: Platform.OS === 'ios' ? 22 : 10
  },
  navItem: { flex: 1, alignItems: 'center' },
  navIcon: { color: MUTED, fontSize: 22 },
  navText: { color: MUTED, fontSize: 10, marginTop: 4 },
  navActive: { color: GOLD, fontWeight: 'bold' }
});
