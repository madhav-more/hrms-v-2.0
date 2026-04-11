import React, { useCallback, useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  RefreshControl, 
  TouchableOpacity, 
  Dimensions,
  Animated,
  StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { useAuth } from '../../hooks/useAuth';
import { useFetch } from '../../hooks/useFetch';
import { getTodayStatus, getMySummary } from '../../api/attendance.api';
import { getUpcomingBirthdays } from '../../api/employee.api';
import { isManagement } from '../../utils/roleUtils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PremiumHeader from '../../components/common/PremiumHeader';


const { width } = Dimensions.get('window');

const StatCard = ({ icon, label, value, sub, colors: gradientColors }) => (
  <View style={styles.statCard}>
    <LinearGradient
      colors={[gradientColors[0] + '10', '#fff']}
      style={StyleSheet.absoluteFill}
    />
    <View style={[styles.statAccent, { backgroundColor: gradientColors[0] }]} />
    <View style={styles.statTop}>
      <View style={[styles.statIconContainer, { backgroundColor: gradientColors[0] + '15' }]}>
        <Ionicons name={icon} size={20} color={gradientColors[0]} />
      </View>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
    <Text style={styles.statValue}>{value ?? '—'}</Text>
    {sub && <Text style={styles.statSub}>{sub}</Text>}
  </View>
);

const NanoAction = ({ label, sub, icon, onPress, accent = false }) => (
  <TouchableOpacity 
    style={[styles.nanoBtn, accent && styles.nanoBtnAccent]} 
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={[styles.nanoIconBg, accent && styles.nanoIconBgAccent]}>
      <Ionicons name={icon} size={18} color={accent ? '#fff' : 'rgba(255,255,255,0.7)'} />
    </View>
    <View style={styles.nanoContent}>
      <Text style={styles.nanoLabel}>{label}</Text>
      <Text style={styles.nanoSub}>{sub}</Text>
    </View>
    <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.3)" />
  </TouchableOpacity>
);

const DashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const { data: todayStatus, execute: fetchStatus } = useFetch(getTodayStatus, null);
  const { data: summaryData, execute: fetchSummary } = useFetch(getMySummary, { summary: { present: 0, absent: 0, late: 0, totalHours: 0 } });
  const { data: birthdaysData, execute: fetchBirthdays } = useFetch(getUpcomingBirthdays, null);
  
  const isAdmin = isManagement(user?.role);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
    return () => clearInterval(timer);
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchStatus(), fetchSummary(), fetchBirthdays()]);
    setRefreshing(false);
  }, [fetchStatus, fetchSummary, fetchBirthdays]);

  const hr = currentTime.getHours();
  const getGreeting = (h) => {
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const isCheckedIn = !!todayStatus?.record?.inTime;
  const isCheckedOut = !!todayStatus?.record?.outTime;

  const formatTime = (d) => d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const formatDate = (d) => d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  const fmtRecordTime = (time) => {
    if (!time) return '--:--';
    return new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={styles.container}>
      <PremiumHeader 
        moduleBadge="DASHBOARD"
        user={user}
        navigation={navigation}
      >
        <View style={styles.headerStatsStrip}>
          <View style={styles.headerStat}>
            <Text style={styles.headerStatLabel}>STATUS</Text>
            <View style={styles.statusPill}>
               <View style={[styles.statusDot, { backgroundColor: isCheckedIn ? (isCheckedOut ? colors.warning : colors.success) : colors.error }]} />
               <Text style={styles.statusText}>{isCheckedIn ? (isCheckedOut ? 'OUT' : 'PRESENT') : 'ABSENT'}</Text>
            </View>
          </View>
          <View style={styles.headerDivider} />
          <View style={styles.headerStat}>
             <Text style={styles.headerStatLabel}>LIVE CLOCK</Text>
             <Text style={styles.headerStatValue}>{formatTime(currentTime)}</Text>
          </View>
        </View>
      </PremiumHeader>



      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.greetingText}>{getGreeting(hr)},</Text>
          <Text style={styles.userName}>{user?.name?.split(' ')[0]} 👋</Text>
          <Text style={styles.dateText}>{formatDate(currentTime)}</Text>
        </View>

        {/* Hero Attendance Card */}
        <View style={styles.heroWrapper}>
          <LinearGradient
            colors={colors.gradients.primary}
            style={styles.heroCard}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          >
            <View style={[styles.blob, styles.blob1]} />
            <View style={[styles.blob, styles.blob2]} />
 
            <View style={styles.heroContent}>
              <View style={styles.heroHeader}>
                <Ionicons name="pulse" size={16} color="rgba(255,255,255,0.6)" />
                <Text style={styles.heroLabel}>TODAY'S ACTIVITY</Text>
              </View>
 
              <View style={styles.timeStats}>
                <View style={styles.timeItem}>
                  <Text style={styles.timeItemLabel}>CHECK IN</Text>
                  <Text style={[styles.timeItemValue, isCheckedIn && { color: '#fff', opacity: 1 }]}>
                    {isCheckedIn ? fmtRecordTime(todayStatus.record.inTime) : 'NOT YET'}
                  </Text>
                </View>
                <View style={styles.timeSeparator} />
                <View style={styles.timeItem}>
                  <Text style={styles.timeItemLabel}>CHECK OUT</Text>
                  <Text style={[styles.timeItemValue, isCheckedOut && { color: '#fff', opacity: 1 }]}>
                    {isCheckedOut ? fmtRecordTime(todayStatus.record.outTime) : '--:--'}
                  </Text>
                </View>
              </View>
 
              <View style={styles.heroActions}>
                <NanoAction 
                  label="Attendance" 
                  sub="History" 
                  icon="calendar-outline" 
                  onPress={() => navigation.navigate('AttendanceTab')} 
                />
                <NanoAction 
                  label="Check In/Out" 
                  sub="Mark Status" 
                  icon="time-outline" 
                  accent 
                  onPress={() => navigation.navigate('AttendanceTab')} 
                />
              </View>
            </View>
          </LinearGradient>
        </View>


        {/* Summary Grid */}
        <Text style={styles.sectionTitle}>Monthly Performance</Text>
        <View style={styles.statGrid}>
          <StatCard 
            icon="checkmark-circle" 
            label="PRESENT" 
            value={summaryData?.summary?.present} 
            sub="Work Days" 
            colors={[colors.success, '#059669']} 
          />
          <StatCard 
            icon="close-circle" 
            label="ABSENT" 
            value={summaryData?.summary?.absent} 
            sub="Missed" 
            colors={[colors.error, '#B91C1C']} 
          />
          <StatCard 
            icon="timer" 
            label="LATE INS" 
            value={summaryData?.summary?.late} 
            sub="Late Entry" 
            colors={[colors.warning, '#D97706']} 
          />
          <StatCard 
            icon="trending-up" 
            label="AVG HOURS" 
            value={summaryData?.summary?.present ? (summaryData.summary.totalHours / summaryData.summary.present).toFixed(1) + 'h' : '—'} 
            sub="Per Day" 
            colors={colors.gradients.accent} 
          />
        </View>

        {/* Celebrations Section */}
        {birthdaysData && birthdaysData.length > 0 && (
          <View style={styles.celebrationsSection}>
            <Text style={styles.sectionTitle}>Celebrations</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.celebrationScroll}>
              {birthdaysData.map((emp) => {
                 const isToday = new Date(emp.dateOfBirth).getDate() === new Date().getDate();
                 return (
                  <View key={emp.employeeCode} style={styles.birthdayCard}>
                    <Avatar name={emp.name} url={emp.profileImageUrl} size={48} />
                    <View style={styles.birthdayInfo}>
                      <Text style={styles.birthdayName} numberOfLines={1}>{emp.name}</Text>
                      <Text style={[styles.birthdayDate, isToday && { color: colors.gradients.accent[0] }]}>
                        {isToday ? 'Today' : 'Tomorrow'}
                      </Text>
                    </View>
                    <View style={[styles.birthdayIconBg, { backgroundColor: colors.gradients.accent[0] + '15' }]}>
                       <Ionicons name="gift" size={20} color={colors.gradients.accent[0]} />
                    </View>
                  </View>
                 );
              })}
            </ScrollView>
          </View>
        )}

        {/* Navigation Quick Links */}

        <View style={styles.quickLinksSection}>
           <Text style={styles.sectionTitle}>Quick Actions</Text>
           <View style={styles.quickActionGrid}>
              {[
                { label: 'Leave Center', icon: 'airplane-outline', navParams: ['LeavesTab'], color: colors.gradients.secondary[0] },
                { label: 'My Payroll', icon: 'cash-outline', navParams: ['MenuTab', { screen: 'Payroll' }], color: colors.gradients.accent[0] },
                { label: 'Directory', icon: 'people-outline', navParams: [isAdmin ? 'TeamTab' : 'MenuTab', isAdmin ? {} : { screen: 'Profile' }], color: colors.gradients.primary[0] }
              ].map((item, idx) => (
                <TouchableOpacity 
                  key={idx} 
                  style={styles.adminActionCard}
                  onPress={() => navigation.navigate(...item.navParams)}
                >
                   <View style={[styles.adminIconBox, { backgroundColor: item.color + '15' }]}>
                      <Ionicons name={item.icon} size={22} color={item.color} />
                   </View>
                   <View style={styles.adminActionInfo}>
                      <Text style={styles.adminActionLabel}>{item.label}</Text>
                      <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                   </View>
                </TouchableOpacity>
              ))}
           </View>
        </View>
        
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  masterHeader: { 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 100,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerTitleCenter: { alignItems: 'center' },
  headerMainTitle: { fontSize: 18, fontWeight: '900', color: '#fff', letterSpacing: 1 },
  moduleBadge: { 
    backgroundColor: 'rgba(255,255,255,0.15)', 
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginTop: 2,
  },
  moduleBadgeText: { fontSize: 8, fontWeight: '900', color: 'rgba(255,255,255,0.8)', letterSpacing: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerBtn: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  headerAvatar: { borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)' },
  
  headerStatsStrip: {
    flexDirection: 'row',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    marginTop: 16,
  },


  headerStat: { flex: 1, alignItems: 'center' },
  headerStatLabel: { fontSize: 8, fontWeight: '800', color: 'rgba(255,255,255,0.5)', marginBottom: 4, letterSpacing: 1 },
  headerStatValue: { fontSize: 13, fontWeight: '800', color: '#fff' },
  headerDivider: { width: 1, height: '60%', alignSelf: 'center', backgroundColor: 'rgba(255,255,255,0.1)' },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.2)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, fontWeight: '900', color: '#fff' },

  scrollContent: { paddingHorizontal: 20, paddingTop: 24 },
  welcomeSection: { marginBottom: 24 },
  greetingText: { fontSize: 16, fontWeight: '700', color: colors.textSecondary },
  userName: { fontSize: 32, fontWeight: '900', color: colors.text, letterSpacing: -1 },
  dateText: { fontSize: 14, color: colors.textTertiary, fontWeight: '600', marginTop: 2 },
  
  heroWrapper: { marginBottom: 28 },
  heroCard: { borderRadius: 32, padding: 24, overflow: 'hidden', elevation: 8, shadowColor: colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 15 },
  blob: { position: 'absolute', width: 120, height: 120, borderRadius: 60, opacity: 0.2 },
  blob1: { top: -40, right: -40, backgroundColor: '#fff' },
  blob2: { bottom: -40, left: -40, backgroundColor: '#fff' },
  heroContent: { zIndex: 1 },
  heroHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 },
  heroLabel: { fontSize: 10, fontWeight: '900', color: 'rgba(255,255,255,0.7)', letterSpacing: 1 },
  
  timeStats: { flexDirection: 'row', alignItems: 'center', gap: 32, marginBottom: 24 },
  timeItem: { flex: 1 },
  timeItemLabel: { fontSize: 9, fontWeight: '800', color: 'rgba(255,255,255,0.6)', marginBottom: 4 },
  timeItemValue: { fontSize: 20, fontWeight: '900', color: 'rgba(255,255,255,0.4)' },
  timeSeparator: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.2)' },
  
  heroActions: { flexDirection: 'row', gap: 12 },
  nanoBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.12)', padding: 12, borderRadius: 16 },
  nanoBtnAccent: { backgroundColor: 'rgba(255,255,255,0.2)' },
  nanoIconBg: { width: 32, height: 32, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  nanoIconBgAccent: { backgroundColor: 'rgba(0,0,0,0.15)' },
  nanoContent: { flex: 1 },
  nanoLabel: { color: '#fff', fontSize: 12, fontWeight: '800' },
  nanoSub: { color: 'rgba(255,255,255,0.5)', fontSize: 9, fontWeight: '600' },

  sectionTitle: { fontSize: 18, fontWeight: '900', color: colors.text, marginBottom: 16, letterSpacing: -0.5 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: { width: (width - 52) / 2, backgroundColor: colors.surface, borderRadius: 28, padding: 18, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, position: 'relative', overflow: 'hidden' },
  statAccent: { position: 'absolute', top: 0, left: 0, right: 0, height: 4 },
  statTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  statIconContainer: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  statLabel: { fontSize: 9, fontWeight: '800', color: colors.textTertiary, letterSpacing: 0.5, textTransform: 'uppercase' },
  statValue: { fontSize: 26, fontWeight: '900', color: colors.text, letterSpacing: -1 },
  statSub: { fontSize: 10, color: colors.textTertiary, fontWeight: '600', marginTop: 4 },

  celebrationsSection: { marginTop: 28 },
  celebrationScroll: { gap: 12 },
  birthdayCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: 16, borderRadius: 24, borderWidth: 1, borderColor: colors.border, width: 240, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  birthdayInfo: { flex: 1, marginLeft: 12, marginRight: 8 },
  birthdayName: { fontSize: 15, fontWeight: '800', color: colors.text },
  birthdayDate: { fontSize: 12, fontWeight: '700', color: colors.primary, marginTop: 2 },
  birthdayIconBg: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },

  quickLinksSection: { marginTop: 28 },
  quickActionGrid: { gap: 12 },
  adminActionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: 18, borderRadius: 24, borderWidth: 1, borderColor: colors.border },
  adminIconBox: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  adminActionInfo: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  adminActionLabel: { fontSize: 16, fontWeight: '800', color: colors.text },
});

export default DashboardScreen;
