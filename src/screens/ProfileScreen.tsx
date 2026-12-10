import React from 'react';
import {
  ActivityIndicator,
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import Icon, { IconName } from '../components/Icon';
import { TAB_BAR_SPACE } from '../components/TabBar';
import { useBookings } from '../context/BookingsContext';
import { useProgress } from '../context/ProgressContext';
import { useSession } from '../context/SessionContext';
import { imageFrom } from '../api/mappers';
import { formatRM } from '../data/bookings';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, fonts } from '../theme';
import { appAlert } from '../components/AppAlert';
import { useAvatarUpload } from '../hooks/useAvatarUpload';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

const WALLET = require('../assets/images/profile/wallet.png');
const PROGRESS = require('../assets/images/profile/hourglass.png');
const AVATAR_SIZE = 142;
const GLOW_H = 360;


function StatCard({
  image,
  label,
  value,
  onPress,
}: {
  image: ImageSourcePropType;
  label: string;
  value: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.stat, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${value}`}
    >
      <Image source={image} style={styles.statIcon} resizeMode="contain" />
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <View style={styles.statChevron}>
        <Icon name="chevronRight" size={20} strokeWidth={2.2} color={colors.text} />
      </View>
    </Pressable>
  );
}

function MenuRow({
  icon,
  label,
  onPress,
  last,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.menuRow, !last && styles.menuDivider, pressed && styles.menuPressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <Icon name={icon} size={24} strokeWidth={1.7} color={colors.text} />
      <Text style={styles.menuLabel}>{label}</Text>
      <Icon name="chevronRight" size={20} strokeWidth={2.2} color={colors.text} />
    </Pressable>
  );
}

export default function ProfileScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useSession();
  const { walletBalance } = useBookings();
  const { logs, currentWeek } = useProgress();
  const firstName = user?.name.trim().split(' ')[0] || 'there';
  // signed up with email → show it; with a mobile number → show that
  const contact = user?.email || user?.phone || '';
  // TODO: the API has no progress percentage — this is the share of plan weeks with a check-in
  const progressPercent = Math.min(100, Math.round((logs.length / Math.max(1, currentWeek)) * 100));

  const { uploading, changePhoto: editPhoto } = useAvatarUpload();
  const openWallet = () => navigation.navigate('Wallet');
  const openProgress = () => navigation.navigate('ProgressLog');
  const openHelp = () => navigation.navigate('Support');
  const openPrivacy = () => navigation.navigate('Page', { slug: 'privacy-policy', title: 'Privacy Policy' });

  const logOut = () =>
    appAlert('Log out?', 'You will need to sign in again to book consultations.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          navigation
            .getParent<NativeStackNavigationProp<RootStackParamList>>()
            ?.reset({ index: 0, routes: [{ name: 'Welcome' }] });
        },
      },
    ], { icon: 'logout' });

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <Svg width={width} height={GLOW_H} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="profileGlow" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#D6EFE4" />
            <Stop offset="0.6" stopColor="#ECF7EE" />
            <Stop offset="1" stopColor={colors.background} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={GLOW_H} fill="url(#profileGlow)" />
      </Svg>

      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 30,
          paddingBottom: insets.bottom + TAB_BAR_SPACE,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.top}>
          <View>
            <Image source={imageFrom(user?.avatar_url)} style={styles.avatar} />
            {uploading && (
              <View style={styles.avatarBusy}>
                <ActivityIndicator color={colors.white} size="large" />
              </View>
            )}
            <Pressable
              style={styles.editBadge}
              onPress={editPhoto}
              disabled={uploading}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
            >
              <Icon name="pencil" size={14} strokeWidth={2.2} color={colors.white} />
            </Pressable>
          </View>
          <Text style={styles.hi} numberOfLines={1}>
            Hi, {firstName}!
          </Text>
          <Text style={styles.contact} numberOfLines={1}>
            {contact}
          </Text>
        </View>

        <View style={styles.stats}>
          <StatCard image={WALLET} label="My Wallet" value={formatRM(walletBalance)} onPress={openWallet} />
          <StatCard image={PROGRESS} label="My Progress" value={`${progressPercent}%`} onPress={openProgress} />
        </View>

        <View style={styles.menu}>
          <MenuRow icon="user" label="Edit Profile" onPress={() => navigation.navigate('EditProfile')} />
          <MenuRow icon="help" label="Help" onPress={openHelp} />
          <MenuRow icon="privacy" label="Privacy Policy" onPress={openPrivacy} />
          <MenuRow
            icon="document"
            label="Terms & Conditions"
            onPress={() => navigation.navigate('Page', { slug: 'terms-and-conditions', title: 'Terms & Conditions' })}
          />
          <MenuRow
            icon="wallet"
            label="Refund Policy"
            onPress={() => navigation.navigate('Page', { slug: 'refund-policy', title: 'Refund Policy' })}
          />
          <MenuRow icon="logout" label="Log-Out" onPress={logOut} last />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pressed: { opacity: 0.9, transform: [{ scale: 0.985 }] },
  top: { alignItems: 'center', paddingHorizontal: 24 },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: '#BFE3A6',
  },
  avatarBusy: {
    ...StyleSheet.absoluteFill,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: 'rgba(0,44,23,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBadge: {
    position: 'absolute',
    left: AVATAR_SIZE * 0.83 - 15,
    top: AVATAR_SIZE * 0.84 - 15,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hi: { marginTop: 20, fontFamily: fonts.bold, fontSize: 18, color: colors.primary },
  contact: { marginTop: 4, fontFamily: fonts.medium, fontSize: 13, color: colors.text },
  stats: { flexDirection: 'row', gap: 11, paddingHorizontal: 17, marginTop: 52 },
  stat: {
    flex: 1,
    minHeight: 112,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 12,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  statIcon: { width: 44, height: 44 },
  statLabel: { marginTop: 8, fontFamily: fonts.medium, fontSize: 12.5, color: colors.text },
  statValue: { marginTop: 3, fontFamily: fonts.bold, fontSize: 15, color: colors.primary },
  statChevron: { position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' },
  menu: {
    marginHorizontal: 17,
    marginTop: 14,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderRadius: 14,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  menuRow: { height: 58, flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  menuPressed: { opacity: 0.6 },
  menuLabel: { flex: 1, fontFamily: fonts.bold, fontSize: 15, color: colors.text },
});
