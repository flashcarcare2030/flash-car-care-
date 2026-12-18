
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ImageBackground,
  Image,
  Linking,
  Alert
} from 'react-native';

const GOLD = '#D6B45C';
const BG = '#08090B';
const CARD = '#17191D';

const services = [
  { name: 'غسيل خارجي', price: 250, icon: '✦' },
  { name: 'غسيل داخلي', price: 250, icon: '◈' },
  { name: 'داخلي وخارجي', price: 350, icon: '✧' },
  { name: 'غسيل عميق', price: 600, icon: '◆' },
  { name: 'تنظيف كيماوي', price: 900, icon: '❖' },
  { name: 'تلميع يدوي', price: 750, icon: '✺' }
];

const packages = [
  { name: 'الباقة الفضية', price: 600, detail: '4 غسلات خارجية', color: '#AEB5C0' },
  { name: 'الباقة الذهبية', price: 1000, detail: '3 غسلات داخلية وخارجية', color: GOLD },
  { name: 'الباقة البلاتينية VIP', price: 1200, detail: '4 غسلات داخلية وخارجية', color: '#DCE0E7' }
];

export default function App() {
  const [car, setCar] = useState('سيدان');
  const [selected, setSelected] = useState('غسيل خارجي');
  const [selectedPackage, setSelectedPackage] = useState(null);

  const currentService = services.find(s => s.name === selected);
  const extra = car === 'SUV / 4x4' ? 35 : 0;
  const total = currentService ? currentService.price + extra : 0;

  const bookNow = async () => {
    let message = 'مرحباً Flash Car Care، أريد حجز خدمة.%0A';
    message += `نوع السيارة: ${car}%0A`;

    if (selectedPackage) {
      message += `الباقة: ${selectedPackage.name}%0A`;
      message += `السعر: ${selectedPackage.price} جنيه`;
    } else {
      message += `الخدمة: ${selected}%0A`;
      message += `السعر: ${total} جنيه`;
    }

    const url = `https://wa.me/201559232247?text=${message}`;

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('تنبيه', 'تعذر فتح واتساب. حاول مرة أخرى.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />

      <ScrollView showsVerticalScrollIndicator={false}>

        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>FLASH</Text>
            <Text style={styles.logoSub}>CAR CARE</Text>
          </View>
          <View style={styles.headerTag}>
            <Text style={styles.headerTagText}>PREMIUM</Text>
          </View>
        </View>

        <ImageBackground
          source={{
            uri: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200'
          }}
          style={styles.hero}
          imageStyle={{ borderRadius: 22 }}
        >
          <View style={styles.heroOverlay}>
            <Text style={styles.heroSmall}>THE ART OF CAR CARE</Text>
            <Text style={styles.heroTitle}>سيارتك تستحق{'\n'}عناية استثنائية</Text>
            <Text style={styles.heroDesc}>
              تجربة عناية فاخرة حتى باب منزلك
            </Text>
            <TouchableOpacity
              style={styles.heroButton}
              onPress={() => {
                setSelected('غسيل خارجي');
                setSelectedPackage(null);
              }}
            >
              <Text style={styles.heroButtonText}>اكتشف خدماتنا ←</Text>
            </TouchableOpacity>
          </View>
        </ImageBackground>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>اختر سيارتك</Text>
          <Text style={styles.muted}>حدد فئة السيارة لحساب السعر</Text>

          <View style={styles.carRow}>
            {['سيدان', 'SUV / 4x4'].map(item => (
              <TouchableOpacity
                key={item}
                style={[styles.carOption, car === item && styles.activeOption]}
                onPress={() => setCar(item)}
              >
                <Text style={styles.carIcon}>🚘</Text>
                <Text style={[styles.optionText, car === item && styles.activeText]}>
                  {item}
                </Text>
                <Text style={styles.mutedSmall}>
                  {item === 'سيدان' ? 'السعر الأساسي' : '+35 جنيه'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>خدماتنا المميزة</Text>
          <Text style={styles.muted}>اختر الخدمة المناسبة لسيارتك</Text>

          <View style={styles.serviceGrid}>
            {services.map(item => (
              <TouchableOpacity
                key={item.name}
                style={[
                  styles.serviceCard,
                  selected === item.name && !selectedPackage && styles.selectedCard
                ]}
                onPress={() => {
                  setSelected(item.name);
                  setSelectedPackage(null);
                }}
              >
                <Text style={styles.serviceIcon}>{item.icon}</Text>
                <Text style={styles.serviceName}>{item.name}</Text>
                <Text style={styles.servicePrice}>
                  {item.price + extra} جنيه
                </Text>
                {selected === item.name && !selectedPackage && (
                  <Text style={styles.check}>✓ محدد</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>باقات الاشتراك</Text>
          <Text style={styles.muted}>عناية مستمرة وقيمة أكبر لسيارتك</Text>

          {packages.map(item => (
            <TouchableOpacity
              key={item.name}
              style={[
                styles.packageCard,
                selectedPackage?.name === item.name && styles.selectedCard
              ]}
              onPress={() => setSelectedPackage(item)}
            >
              <View style={styles.packageTop}>
                <View>
                  <Text style={[styles.packageName, { color: item.color }]}>
                    {item.name}
                  </Text>
                  <Text style={styles.packageDetail}>{item.detail}</Text>
                </View>
                <Text style={styles.packagePrice}>{item.price} ج</Text>
              </View>
              {selectedPackage?.name === item.name && (
                <Text style={styles.check}>✓ تم اختيار الباقة</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.bookingBox}>
          <Text style={styles.bookingTitle}>جاهز لتجربة مختلفة؟</Text>
          <Text style={styles.bookingDesc}>
            احجز الآن وسيتم التواصل معك لتأكيد الموعد
          </Text>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>السعر المحدد</Text>
            <Text style={styles.totalPrice}>
              {selectedPackage
                ? `${selectedPackage.price} جنيه`
                : `${total} جنيه`}
            </Text>
          </View>

          <TouchableOpacity style={styles.bookButton} onPress={bookNow}>
            <Text style={styles.bookButtonText}>احجز خدمتك الآن عبر واتساب</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.logo}>FLASH</Text>
          <Text style={styles.footerText}>PREMIUM CAR CARE EXPERIENCE</Text>
          <Text style={styles.footerPhone}>01559232247</Text>
          <Text style={styles.copyright}>© FLASH CAR CARE 2026</Text>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 45,
    paddingBottom: 22,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  logo: {
    color: GOLD,
    fontSize: 32,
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
  headerTag: {
    borderWidth: 1,
    borderColor: GOLD,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20
  },
  headerTagText: {
    color: GOLD,
    fontSize: 10,
    letterSpacing: 2
  },
  hero: {
    height: 340,
    marginHorizontal: 18,
    marginBottom: 12,
    justifyContent: 'flex-end',
    backgroundColor: '#222'
  },
  heroOverlay: {
    backgroundColor: 'rgba(0,0,0,0.58)',
    padding: 22,
    borderRadius: 22
  },
  heroSmall: {
    color: GOLD,
    fontSize: 10,
    letterSpacing: 3,
    marginBottom: 12
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 31,
    fontWeight: '900',
    textAlign: 'right',
    lineHeight: 43
  },
  heroDesc: {
    color: '#DDDDDD',
    fontSize: 14,
    textAlign: 'right',
    marginTop: 12
  },
  heroButton: {
    backgroundColor: GOLD,
    padding: 13,
    borderRadius: 10,
    alignSelf: 'flex-end',
    marginTop: 18
  },
  heroButtonText: {
    color: BG,
    fontWeight: 'bold'
  },
  section: {
    paddingHorizontal: 19,
    marginTop: 32
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    textAlign: 'right'
  },
  muted: {
    color: '#858585',
    fontSize: 13,
    textAlign: 'right',
    marginTop: 7,
    marginBottom: 17
  },
  mutedSmall: {
    color: '#858585',
    fontSize: 11,
    marginTop: 5
  },
  carRow: {
    flexDirection: 'row-reverse',
    gap: 12
  },
  carOption: {
    flex: 1,
    backgroundColor: CARD,
    padding: 17,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#292B30'
  },
  activeOption: {
    borderColor: GOLD,
    backgroundColor: '#252117'
  },
  carIcon: {
    fontSize: 27,
    marginBottom: 8
  },
  optionText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold'
  },
  activeText: {
    color: GOLD
  },
  serviceGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10
  },
  serviceCard: {
    width: '48%',
    backgroundColor: CARD,
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: '#292B30',
    minHeight: 125
  },
  selectedCard: {
    borderColor: GOLD,
    backgroundColor: '#242016'
  },
  serviceIcon: {
    color: GOLD,
    fontSize: 24,
    textAlign: 'right'
  },
  serviceName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 12
  },
  servicePrice: {
    color: GOLD,
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 7
  },
  check: {
    color: GOLD,
    fontSize: 11,
    textAlign: 'right',
    marginTop: 8
  },
  packageCard: {
    backgroundColor: CARD,
    borderRadius: 15,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#303238'
  },
  packageTop: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  packageName: {
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'right'
  },
  packageDetail: {
    color: '#AAAAAA',
    fontSize: 12,
    textAlign: 'right',
    marginTop: 7
  },
  packagePrice: {
    color: GOLD,
    fontSize: 20,
    fontWeight: 'bold'
  },
  bookingBox: {
    margin: 19,
    marginTop: 35,
    padding: 22,
    backgroundColor: '#191A1C',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#69552B'
  },
  bookingTitle: {
    color: GOLD,
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  bookingDesc: {
    color: '#AAAAAA',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10
  },
  totalRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    marginTop: 25,
    marginBottom: 18
  },
  totalLabel: {
    color: '#FFFFFF',
    fontSize: 15
  },
  totalPrice: {
    color: GOLD,
    fontSize: 19,
    fontWeight: 'bold'
  },
  bookButton: {
    backgroundColor: GOLD,
    padding: 17,
    borderRadius: 12
  },
  bookButtonText: {
    color: BG,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  footer: {
    padding: 30,
    alignItems: 'center'
  },
  footerText: {
    color: '#888888',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 8
  },
  footerPhone: {
    color: GOLD,
    marginTop: 15,
    fontSize: 15
  },
  copyright: {
    color: '#555555',
    fontSize: 10,
    marginTop: 18
  }
});
