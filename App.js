
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator, Alert, SafeAreaView, ScrollView, StatusBar,
  StyleSheet, Text, TextInput, TouchableOpacity, View
} from "react-native";
import { createClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";

const SUPABASE_URL = "https://jsekidhcvipsbqrnxqhy.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ITy4j3UciUamVHb4hwFauw_5dShbGiP";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false
  }
});

const C = {
  bg: "#07111D",
  panel: "#101F30",
  panel2: "#14283B",
  gold: "#D9B66A",
  white: "#F7F8FA",
  muted: "#A8B4C2",
  line: "#26384A",
  green: "#4CC38A"
};

const SERVICES = [
  {id:"ext",name:"غسيل خارجي",price:250,desc:"تنظيف الهيكل والزجاج والجنوط"},
  {id:"int",name:"غسيل داخلي",price:250,desc:"تنظيف المقصورة والأسطح الداخلية"},
  {id:"both",name:"داخلي وخارجي",price:350,desc:"العناية الكاملة بسيارتك"},
  {id:"deep",name:"تنظيف عميق",price:600,desc:"تنظيف تفصيلي للمقصورة"},
  {id:"chem",name:"غسيل كيماوي",price:900,desc:"معالجة وتنظيف متخصص"},
  {id:"polish",name:"تلميع يدوي",price:750,desc:"عناية يدوية ولمعان"}
];

const PACKAGES = [
  {name:"فضية",price:600,detail:"4 غسلات خارجية"},
  {name:"ذهبية",price:1000,detail:"3 غسلات داخلية وخارجية"},
  {name:"بلاتينية VIP",price:1200,detail:"4 غسلات داخلية وخارجية"}
];

const SLOTS = [
  "9 ص - 11 ص",
  "11 ص - 1 م",
  "1 م - 3 م",
  "3 م - 5 م"
];

const AREAS = [
  "التجمع الخامس",
  "مدينتي",
  "مصر الجديدة",
  "مدينة نصر",
  "أخرى"
];

const money = n => `${n} جنيه`;

function Btn({title,onPress,outline=false,disabled=false}) {
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      style={[
        s.btn,
        outline && s.btnOutline,
        disabled && {opacity:0.45}
      ]}
    >
      <Text style={[s.btnText,outline && {color:C.gold}]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function Field({label,value,onChangeText,placeholder,keyboardType}) {
  return (
    <View style={{marginBottom:12}}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#78899A"
        keyboardType={keyboardType || "default"}
        style={s.input}
      />
    </View>
  );
}

function Choice({label,selected,onPress,sub}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[s.choice,selected && s.choiceOn]}
    >
      <View style={{flex:1}}>
        <Text style={[s.choiceTitle,selected && {color:C.gold}]}>
          {label}
        </Text>
        {!!sub && <Text style={s.small}>{sub}</Text>}
      </View>
      <Text style={{color:selected?C.gold:C.muted,fontSize:18}}>
        {selected?"●":"○"}
      </Text>
    </TouchableOpacity>
  );
}

function Header({setPage}) {
  return (
    <View style={s.header}>
      <View>
        <Text style={s.brand}>
          FLASH <Text style={{color:C.gold}}>CAR CARE</Text>
        </Text>
        <Text style={s.tagline}>العناية بسيارتك.. أينما كنت</Text>
      </View>
      <TouchableOpacity
        onPress={()=>setPage("profile")}
        style={s.avatar}
      >
        <Text style={{color:C.gold,fontWeight:"900"}}>F</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function App() {
  const [page,setPage] = useState("home");
  const [service,setService] = useState(SERVICES[2]);
  const [carType,setCarType] = useState("سيدان");
  const [date,setDate] = useState("");
  const [slot,setSlot] = useState(SLOTS[0]);
  const [area,setArea] = useState(AREAS[0]);
  const [address,setAddress] = useState("");
  const [name,setName] = useState("");
  const [phone,setPhone] = useState("");
  const [notes,setNotes] = useState("");
  const [payment,setPayment] = useState("نقدي عند تقديم الخدمة");
  const [loading,setLoading] = useState(false);
  const [bookings,setBookings] = useState([]);
  const [selectedPackage,setSelectedPackage] = useState(null);
  const [vehicle,setVehicle] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [loggedIn,setLoggedIn] = useState(false);
  const [points,setPoints] = useState(0);

  const price = useMemo(
    () => (selectedPackage ? selectedPackage.price : service.price)
      + (carType === "SUV / 4x4" ? 35 : 0),
    [service,carType,selectedPackage]
  );

  useEffect(() => {
    loadBookings();
  }, []);

  async function loadBookings() {
    const {data,error} = await supabase
      .from("bookings")
      .select("id,customer_name,phone,car,area,service,booking_date,booking_time,status,price,created_at")
      .order("created_at",{ascending:false})
      .limit(30);

    if (!error && data) {
      setBookings(data);
    }
  }

  async function submitBooking() {
    if (!name.trim() || !phone.trim() || !date.trim() || !address.trim()) {
      Alert.alert("بيانات ناقصة","اكتب الاسم ورقم الهاتف والتاريخ والعنوان.");
      return;
    }

    if (!/^[0-9+٠-٩ ]{8,16}$/.test(phone.trim())) {
      Alert.alert("رقم الهاتف","راجع رقم الهاتف وحاول مرة أخرى.");
      return;
    }

    setLoading(true);

    const serviceName = selectedPackage
      ? `باقة ${selectedPackage.name}`
      : service.name;

    const payload = {
      customer_name:name.trim(),
      phone:phone.trim(),
      car:`${carType}${vehicle.trim()?` - ${vehicle.trim()}`:""}`,
      area,
      service:serviceName,
      booking_date:date.trim(),
      booking_time:slot,
      notes:`العنوان: ${address.trim()} | الدفع: ${payment}${notes.trim()?` | ملاحظات: ${notes.trim()}`:""}`,
      status:"pending",
      price
    };

    const {data,error} = await supabase
      .from("bookings")
      .insert(payload)
      .select()
      .single();

    setLoading(false);

    if (error) {
      Alert.alert(
        "تعذر إرسال الحجز",
        "لم يتم حفظ الحجز. راجع صلاحيات قاعدة البيانات وأسماء الأعمدة.\n"+error.message
      );
      return;
    }

    setBookings(old=>[data,...old]);
    setPoints(p=>p+Math.floor(price/10));

    Alert.alert(
      "تم استلام طلبك",
      "رقم الطلب: "+String(data.id).slice(0,8)+
      "\nسيتم التواصل معك لتأكيد الموعد."
    );

    setSelectedPackage(null);
    setPage("history");
  }

  async function signIn() {
    if (!email.trim() || !password) {
      Alert.alert("بيانات ناقصة","اكتب البريد وكلمة المرور.");
      return;
    }

    setLoading(true);

    const {error} = await supabase.auth.signInWithPassword({
      email:email.trim(),
      password
    });

    setLoading(false);

    if (error) {
      Alert.alert("تعذر تسجيل الدخول",error.message);
      return;
    }

    setLoggedIn(true);
    Alert.alert("أهلاً بك","تم تسجيل الدخول.");
  }

  async function signUp() {
    if (!email.trim() || !password) {
      Alert.alert("بيانات ناقصة","اكتب البريد وكلمة المرور.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("كلمة المرور","استخدم 6 أحرف على الأقل.");
      return;
    }

    setLoading(true);

    const {error} = await supabase.auth.signUp({
      email:email.trim(),
      password
    });

    setLoading(false);

    if (error) {
      Alert.alert("تعذر إنشاء الحساب",error.message);
      return;
    }

    Alert.alert(
      "تم إنشاء الطلب",
      "قد تحتاج إلى تأكيد البريد الإلكتروني قبل تسجيل الدخول."
    );
  }

  function serviceCard(item) {
    return (
      <TouchableOpacity
        key={item.id}
        onPress={()=>{
          setService(item);
          setSelectedPackage(null);
          setPage("booking");
        }}
        style={s.serviceCard}
      >
        <Text style={s.serviceIcon}>
          {item.id==="ext"?"✦":
           item.id==="int"?"◈":
           item.id==="both"?"✧":
           item.id==="deep"?"◆":
           item.id==="chem"?"◉":"✥"}
        </Text>
        <Text style={s.serviceName}>{item.name}</Text>
        <Text style={s.price}>{money(item.price)}</Text>
        <Text style={s.small}>{item.desc}</Text>
      </TouchableOpacity>
    );
  }

  function home() {
    return (
      <>
        <View style={s.hero}>
          <Text style={s.eyebrow}>PREMIUM MOBILE CAR CARE</Text>
          <Text style={s.heroTitle}>
            سيارتك تستحق{"\n"}عناية استثنائية.
          </Text>
          <Text style={s.heroSub}>
            خدمات احترافية تصلك أينما كنت.
          </Text>
          <Btn
            title="احجز خدمتك الآن  →"
            onPress={()=>setPage("booking")}
          />
          <Text style={s.heroFoot}>
            FLASH EXPERIENCE • CARE • QUALITY
          </Text>
        </View>

        <View style={s.stats}>
          <View>
            <Text style={s.statNum}>6</Text>
            <Text style={s.small}>خدمات عناية</Text>
          </View>
          <View>
            <Text style={s.statNum}>VIP</Text>
            <Text style={s.small}>باقات مميزة</Text>
          </View>
          <View>
            <Text style={s.statNum}>24/7</Text>
            <Text style={s.small}>استقبال الطلبات</Text>
          </View>
        </View>

        <Text style={s.section}>خدماتنا</Text>
        <View style={s.grid}>
          {SERVICES.map(serviceCard)}
        </View>

        <Text style={s.section}>عضويات Flash</Text>
        {PACKAGES.map(p=>(
          <Choice
            key={p.name}
            label={`${p.name} • ${money(p.price)}`}
            sub={p.detail}
            selected={false}
            onPress={()=>{
              setSelectedPackage(p);
              setPage("booking");
            }}
          />
        ))}

        <View style={s.promo}>
          <Text style={s.promoTitle}>العناية تبدأ من هنا</Text>
          <Text style={s.small}>
            احجز، تابع طلبك، واحتفظ بتاريخ العناية بسيارتك في مكان واحد.
          </Text>
        </View>
      </>
    );
  }

  function booking() {
    return (
      <>
        <Text style={s.pageTitle}>احجز خدمتك</Text>
        <Text style={s.small}>
          اختار الخدمة وبيانات الزيارة. السعر تقديري قبل تأكيد الطلب.
        </Text>

        <Text style={s.section}>الخدمة</Text>
        {SERVICES.map(x=>(
          <Choice
            key={x.id}
            label={`${x.name} — ${money(x.price)}`}
            selected={!selectedPackage && service.id===x.id}
            onPress={()=>{
              setService(x);
              setSelectedPackage(null);
            }}
          />
        ))}

        <Text style={s.section}>الباقات</Text>
        {PACKAGES.map(x=>(
          <Choice
            key={x.name}
            label={`${x.name} — ${money(x.price)}`}
            sub={x.detail}
            selected={selectedPackage?.name===x.name}
            onPress={()=>setSelectedPackage(x)}
          />
        ))}

        <Text style={s.section}>نوع السيارة</Text>
        <View style={s.row}>
          {["سيدان","SUV / 4x4"].map(x=>(
            <View style={{flex:1}} key={x}>
              <Choice
                label={x}
                selected={carType===x}
                onPress={()=>setCarType(x)}
              />
            </View>
          ))}
        </View>

        <Field
          label="ماركة / موديل السيارة (اختياري)"
          value={vehicle}
          onChangeText={setVehicle}
          placeholder="مثال: Toyota Corolla"
        />

        <Text style={s.section}>الموعد والمكان</Text>

        <Field
          label="التاريخ (مثال 2026-12-25)"
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
        />

        <Text style={s.label}>الفترة</Text>
        <View style={s.grid}>
          {SLOTS.map(x=>(
            <View key={x} style={{width:"48%"}}>
              <Choice
                label={x}
                selected={slot===x}
                onPress={()=>setSlot(x)}
              />
            </View>
          ))}
        </View>

        <Text style={s.label}>المنطقة</Text>
        {AREAS.map(x=>(
          <Choice
            key={x}
            label={x}
            selected={area===x}
            onPress={()=>setArea(x)}
          />
        ))}

        <Field
          label="العنوان بالتفصيل"
          value={address}
          onChangeText={setAddress}
          placeholder="الشارع، رقم العمارة، علامة مميزة"
        />

        <Text style={s.section}>بيانات التواصل</Text>

        <Field
          label="الاسم"
          value={name}
          onChangeText={setName}
          placeholder="اسم العميل"
        />

        <Field
          label="رقم الهاتف"
          value={phone}
          onChangeText={setPhone}
          placeholder="01xxxxxxxxx"
          keyboardType="phone-pad"
        />

        <Field
          label="ملاحظات إضافية (اختياري)"
          value={notes}
          onChangeText={setNotes}
          placeholder="أي تفاصيل تساعد الفني"
        />

        <Text style={s.section}>طريقة الدفع</Text>

        <Choice
          label="نقدي عند تقديم الخدمة"
          selected={payment.startsWith("نقدي")}
          onPress={()=>setPayment("نقدي عند تقديم الخدمة")}
        />

        <Choice
          label="إلكتروني — عند تفعيل بوابة الدفع"
          selected={payment.startsWith("إلكتروني")}
          onPress={()=>setPayment("إلكتروني (غير مفعل حتى ربط بوابة الدفع)")}
        />

        <View style={s.total}>
          <Text style={s.small}>إجمالي السعر المبدئي</Text>
          <Text style={s.totalNum}>{money(price)}</Text>
          <Text style={s.small}>إضافة SUV / 4x4: 35 جنيه</Text>
        </View>

        <Btn
          title={loading?"جارٍ إرسال الحجز...":"تأكيد وإرسال طلب الحجز"}
          disabled={loading}
          onPress={submitBooking}
        />

        {loading && (
          <ActivityIndicator color={C.gold} style={{margin:12}}/>
        )}
      </>
    );
  }

  function history() {
    return (
      <>
        <Text style={s.pageTitle}>حجوزاتي</Text>
        <Text style={s.small}>
          الحجوزات التي تسمح صلاحيات قاعدة البيانات بعرضها.
        </Text>

        <Btn
          title="تحديث الحجوزات"
          outline
          onPress={loadBookings}
        />

        {bookings.length===0 ? (
          <View style={s.empty}>
            <Text style={s.emptyIcon}>◷</Text>
            <Text style={s.choiceTitle}>لا توجد حجوزات ظاهرة حالياً</Text>
            <Text style={s.small}>ابدأ بحجز أول خدمة لك.</Text>
            <Btn
              title="احجز الآن"
              onPress={()=>setPage("booking")}
            />
          </View>
        ) : bookings.map((b,i)=>(
          <View key={b.id||i} style={s.bookingCard}>
            <View style={s.rowBetween}>
              <Text style={s.choiceTitle}>
                {b.service||"خدمة Flash"}
              </Text>
              <Text style={s.status}>
                {b.status||"قيد المراجعة"}
              </Text>
            </View>
            <Text style={s.small}>
              رقم الطلب: {String(b.id).slice(0,8)}
            </Text>
            <Text style={s.bodyText}>
              {b.booking_date} • {b.booking_time}
            </Text>
            <Text style={s.bodyText}>
              {b.area} • {b.car}
            </Text>
            <Text style={s.price}>
              {money(Number(b.price)||0)}
            </Text>
          </View>
        ))}
      </>
    );
  }

  function profile() {
    return (
      <>
        <Text style={s.pageTitle}>حسابي</Text>

        <View style={s.profileHero}>
          <View style={s.bigAvatar}>
            <Text style={{color:C.gold,fontSize:30,fontWeight:"900"}}>
              F
            </Text>
          </View>
          <Text style={s.choiceTitle}>
            {loggedIn?"عضو Flash":"مرحباً بك في Flash"}
          </Text>
          <Text style={s.small}>
            حسابك وتجربة العناية بسيارتك
          </Text>
        </View>

        {!loggedIn && (
          <>
            <Field
              label="البريد الإلكتروني"
              value={email}
              onChangeText={setEmail}
              placeholder="name@example.com"
              keyboardType="email-address"
            />

            <Field
              label="كلمة المرور"
              value={password}
              onChangeText={setPassword}
              placeholder="6 أحرف على الأقل"
            />

            <Btn
              title={loading?"جارٍ التنفيذ...":"تسجيل الدخول"}
              disabled={loading}
              onPress={signIn}
            />

            <Btn
              title="إنشاء حساب جديد"
              outline
              disabled={loading}
              onPress={signUp}
            />
          </>
        )}

        <View style={s.stats}>
          <View>
            <Text style={s.statNum}>{bookings.length}</Text>
            <Text style={s.small}>طلبات ظاهرة</Text>
          </View>
          <View>
            <Text style={s.statNum}>{points}</Text>
            <Text style={s.small}>نقاط تقديرية</Text>
          </View>
        </View>

        <Choice
          label="سجل الحجوزات"
          onPress={()=>setPage("history")}
        />

        <Choice
          label="خدمات Flash"
          onPress={()=>setPage("home")}
        />

        <Choice
          label="خدمة العملاء عبر واتساب"
          onPress={()=>Alert.alert(
            "خدمة العملاء",
            "يمكنك التواصل على 01559232247."
          )}
        />

        <Text style={s.small}>
          نقاط الولاء المعروضة محلياً في هذه النسخة،
          وليست رصيداً معتمداً على الخادم بعد.
        </Text>
      </>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={C.bg}
      />

      <Header setPage={setPage}/>

      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
      >
        {page==="home"
          ? home()
          : page==="booking"
          ? booking()
          : page==="history"
          ? history()
          : profile()}

        <Text style={s.footer}>
          FLASH CAR CARE • PREMIUM MOBILE SERVICE
        </Text>
      </ScrollView>

      <View style={s.nav}>
        {[
          ["home","الرئيسية","⌂"],
          ["booking","احجز","＋"],
          ["history","طلباتي","◷"],
          ["profile","حسابي","◎"]
        ].map(([id,label,ic])=>(
          <TouchableOpacity
            key={id}
            onPress={()=>setPage(id)}
            style={s.navItem}
          >
            <Text style={[
              s.navIcon,
              page===id && {color:C.gold}
            ]}>
              {ic}
            </Text>
            <Text style={[
              s.navLabel,
              page===id && {color:C.gold}
            ]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:C.bg},

  header:{
    paddingHorizontal:20,
    paddingTop:10,
    paddingBottom:14,
    flexDirection:"row",
    alignItems:"center",
    justifyContent:"space-between",
    borderBottomWidth:1,
    borderColor:C.line
  },

  brand:{
    color:C.white,
    fontSize:20,
    fontWeight:"900",
    letterSpacing:1.5
  },

  tagline:{color:C.muted,fontSize:11,marginTop:2},

  avatar:{
    width:40,height:40,borderRadius:20,
    borderWidth:1,borderColor:C.gold,
    alignItems:"center",justifyContent:"center",
    backgroundColor:C.panel
  },

  content:{padding:18,paddingBottom:28},

  hero:{
    backgroundColor:"#10263A",
    borderWidth:1,borderColor:"#34475A",
    borderRadius:22,padding:22,marginBottom:18
  },

  eyebrow:{color:C.gold,fontSize:10,fontWeight:"800",letterSpacing:2},

  heroTitle:{
    color:C.white,fontSize:32,fontWeight:"900",
    lineHeight:43,marginTop:14
  },

  heroSub:{
    color:C.muted,fontSize:14,
    marginTop:10,marginBottom:20
  },

  heroFoot:{
    color:"#73869A",fontSize:9,
    letterSpacing:2,marginTop:18
  },

  btn:{
    backgroundColor:C.gold,borderRadius:12,
    paddingVertical:14,paddingHorizontal:16,
    alignItems:"center",marginTop:10
  },

  btnOutline:{
    backgroundColor:"transparent",
    borderWidth:1,borderColor:C.gold
  },

  btnText:{color:"#101923",fontWeight:"900",fontSize:14},

  stats:{
    flexDirection:"row",
    justifyContent:"space-around",
    backgroundColor:C.panel,
    borderRadius:16,padding:16,
    marginBottom:18,borderWidth:1,borderColor:C.line
  },

  statNum:{
    color:C.gold,fontSize:20,
    fontWeight:"900",textAlign:"center"
  },

  small:{color:C.muted,fontSize:11,lineHeight:18},

  section:{
    color:C.gold,fontSize:17,fontWeight:"900",
    marginTop:20,marginBottom:10
  },

  grid:{
    flexDirection:"row",
    flexWrap:"wrap",
    justifyContent:"space-between",
    gap:10
  },

  serviceCard:{
    width:"48%",backgroundColor:C.panel,
    borderRadius:15,borderWidth:1,borderColor:C.line,
    padding:13,minHeight:142
  },

  serviceIcon:{color:C.gold,fontSize:24,marginBottom:10},

  serviceName:{color:C.white,fontWeight:"800",fontSize:13},

  price:{color:C.gold,fontWeight:"900",fontSize:14,marginTop:7},

  choice:{
    flexDirection:"row",
    alignItems:"center",
    backgroundColor:C.panel,
    borderWidth:1,borderColor:C.line,
    borderRadius:12,padding:13,marginBottom:8
  },

  choiceOn:{
    borderColor:C.gold,
    backgroundColor:"#172A3B"
  },

  choiceTitle:{color:C.white,fontSize:13,fontWeight:"800"},

  label:{color:C.muted,fontSize:12,marginBottom:7,marginTop:5},

  input:{
    backgroundColor:C.panel,
    borderColor:C.line,borderWidth:1,
    borderRadius:10,paddingHorizontal:13,
    paddingVertical:12,color:C.white,
    textAlign:"right",fontSize:14
  },

  row:{flexDirection:"row",gap:8},

  rowBetween:{
    flexDirection:"row",
    alignItems:"center",
    justifyContent:"space-between"
  },

  total:{
    backgroundColor:C.panel2,
    borderWidth:1,borderColor:C.gold,
    borderRadius:15,padding:17,
    marginTop:18,alignItems:"center"
  },

  totalNum:{color:C.gold,fontSize:27,fontWeight:"900",marginVertical:5},

  pageTitle:{
    color:C.white,fontSize:26,
    fontWeight:"900",marginBottom:7
  },

  empty:{
    alignItems:"center",padding:25,
    backgroundColor:C.panel,borderRadius:16,marginTop:20
  },

  emptyIcon:{color:C.gold,fontSize:35,marginBottom:12},

  bookingCard:{
    backgroundColor:C.panel,
    borderRadius:14,borderWidth:1,
    borderColor:C.line,padding:15,marginTop:12
  },

  status:{color:C.green,fontSize:11,fontWeight:"800"},

  bodyText:{color:C.white,fontSize:12,marginTop:8},

  profileHero:{
    alignItems:"center",
    backgroundColor:C.panel,
    borderRadius:18,padding:22,marginVertical:16
  },

  bigAvatar:{
    width:68,height:68,borderRadius:34,
    borderWidth:1,borderColor:C.gold,
    alignItems:"center",justifyContent:"center",
    marginBottom:12
  },

  promo:{
    backgroundColor:C.panel2,
    borderRadius:16,padding:18,marginTop:18
  },

  promoTitle:{
    color:C.gold,fontSize:17,
    fontWeight:"900",marginBottom:6
  },

  footer:{
    textAlign:"center",
    color:"#607286",fontSize:9,
    letterSpacing:1,marginTop:25,marginBottom:10
  },

  nav:{
    height:64,
    backgroundColor:"#0B1826",
    borderTopWidth:1,borderColor:C.line,
    flexDirection:"row",
    justifyContent:"space-around",
    alignItems:"center"
  },

  navItem:{alignItems:"center",minWidth:60},

  navIcon:{color:C.muted,fontSize:20},

  navLabel:{color:C.muted,fontSize:10,marginTop:2}
});
