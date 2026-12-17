import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar
} from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content}>

        <Text style={styles.logo}>FLASH</Text>
        <Text style={styles.subtitle}>CAR CARE</Text>

        <Text style={styles.welcome}>
          عناية استثنائية بسيارتك
        </Text>

        <Text style={styles.description}>
          خدمات غسيل وتنظيف احترافية حتى باب بيتك
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>خدماتنا المميزة</Text>

          {[
            ['غسيل خارجي', '250 جنيه'],
            ['غسيل داخلي', '250 جنيه'],
            ['داخلي وخارجي', '350 جنيه'],
            ['غسيل عميق', '600 جنيه'],
            ['تنظيف كيماوي', '900 جنيه'],
            ['تلميع يدوي', '750 جنيه']
          ].map((item, index) => (
            <View style={styles.service} key={index}>
              <Text style={styles.serviceName}>{item[0]}</Text>
              <Text style={styles.price}>{item[1]}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>احجز خدمتك الآن</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          PREMIUM CAR CARE EXPERIENCE
        </Text>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090a0c'
  },
  content: {
    padding: 22,
    paddingTop: 65
  },
  logo: {
    color: '#d6b45c',
    fontSize: 42,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 5
  },
  subtitle: {
    color: '#ffffff',
    fontSize: 15,
    letterSpacing: 7,
    textAlign: 'center'
  },
  welcome: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 45
  },
  description: {
    color: '#aaaaaa',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 12
  },
  card: {
    backgroundColor: '#17191d',
    borderRadius: 18,
    padding: 20,
    marginTop: 35,
    borderWidth: 1,
    borderColor: '#574724'
  },
  cardTitle: {
    color: '#d6b45c',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 18,
    textAlign: 'center'
  },
  service: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333333'
  },
  serviceName: {
    color: '#ffffff',
    fontSize: 15
  },
  price: {
    color: '#d6b45c',
    fontWeight: 'bold'
  },
  button: {
    backgroundColor: '#d6b45c',
    padding: 18,
    borderRadius: 14,
    marginTop: 28
  },
  buttonText: {
    color: '#090a0c',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  footer: {
    color: '#777777',
    textAlign: 'center',
    marginTop: 35,
    letterSpacing: 2,
    fontSize: 10
  }
});
