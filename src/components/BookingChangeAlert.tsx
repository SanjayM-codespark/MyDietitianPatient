import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { useBookings } from '../context/BookingsContext';
import { useNotifications } from '../context/NotificationsContext';
import { useSession } from '../context/SessionContext';
import { Booking, formatDateTime } from '../data/bookings';
import { AppNotification } from '../data/notifications';
import { colors, fonts } from '../theme';
import Icon from './Icon';
import PrimaryButton from './PrimaryButton';

/*
 * "Appointment Cancelled" / "Appointment Rescheduled" popups (Figma).
 *
 * Shown when the app opens, when it comes back to the foreground and every
 * minute while it is open, for each unread cancel / reschedule notification.
 * The notification is marked read once the popup is dismissed, so each change
 * is announced once. The patient's own cancellations are skipped.
 * TODO: with push notifications (no device-token API yet) this could also fire
 * while the app is closed.
 */

const POLL_MS = 60 * 1000;
const SELF_CANCEL_REASON = 'Cancelled by patient'; // sent by ConsultationDetails

type Change = {
  kind: 'cancelled' | 'rescheduled';
  notification: AppNotification;
  booking: Booking;
};

const kindOf = (n: AppNotification): Change['kind'] | null => {
  const text = `${n.title} ${n.body}`;
  if (/reschedul/i.test(text)) {
    return 'rescheduled';
  }
  if (/cancel|declin/i.test(text)) {
    return 'cancelled';
  }
  return null;
};

function CancelArt() {
  return (
    <Svg width={84} height={84} viewBox="0 0 84 84">
      <Circle cx={42} cy={42} r={42} fill="#FF0000" />
      <Path
        d="M30 30l24 24M54 30L30 54"
        stroke="#FFFFFF"
        strokeWidth={9}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function CalendarArt() {
  const cells = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      cells.push(
        <Rect
          key={`${r}-${c}`}
          x={14 + c * 12.5}
          y={44 + r * 11}
          width={10}
          height={8.5}
          rx={1.5}
          fill="#EFEFEF"
        />,
      );
    }
  }
  return (
    <Svg width={96} height={96} viewBox="0 0 96 96">
      <Circle cx={48} cy={48} r={48} fill="#E9E9E9" />
      <G transform="rotate(4 48 50)">
        <Rect x={9} y={24} width={80} height={56} rx={5} fill="#FFFFFF" />
        <Rect x={9} y={24} width={80} height={14} rx={5} fill="#F25454" />
        <Rect x={9} y={32} width={80} height={6} fill="#F25454" />
        {[24, 40, 56, 72].map(x => (
          <Rect
            key={x}
            x={x}
            y={17}
            width={4}
            height={12}
            rx={2}
            fill="#F79A9A"
          />
        ))}
        {cells}
      </G>
    </Svg>
  );
}

function ScheduleRow({
  label,
  value,
  previous,
}: {
  label: string;
  value: string;
  previous?: boolean;
}) {
  return (
    <View
      style={[
        styles.schedule,
        previous ? styles.scheduleOld : styles.scheduleNew,
      ]}
    >
      <View
        style={[
          styles.scheduleIcon,
          previous ? styles.scheduleIconOld : styles.scheduleIconNew,
        ]}
      >
        <Icon
          name="calendar"
          size={22}
          strokeWidth={1.8}
          color={previous ? colors.text : colors.white}
        />
      </View>
      <View style={styles.flex}>
        <Text
          style={[styles.scheduleLabel, !previous && styles.scheduleLabelNew]}
        >
          {label}
        </Text>
        <Text
          style={[styles.scheduleValue, previous && styles.strike]}
          numberOfLines={1}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

/** The popup's contents — art, who changed it, the schedule and the button. */
export function ChangeCard({
  kind,
  booking,
  onPress,
}: {
  kind: Change['kind'];
  booking: Booking;
  onPress: () => void;
}) {
  const cancelled = kind === 'cancelled';
  return (
    <>
      <View style={styles.art}>
        {cancelled ? <CancelArt /> : <CalendarArt />}
      </View>
      <Text style={[styles.title, cancelled && styles.titleCancelled]}>
        {cancelled ? 'Appointment Cancelled' : 'Appointment Rescheduled'}
      </Text>
      <Text style={styles.sub}>
        {cancelled
          ? 'Your consultation has been cancelled by:'
          : 'Your consultation has been rescheduled by'}
      </Text>
      <View
        style={[
          styles.who,
          cancelled ? styles.whoCancelled : styles.whoRescheduled,
        ]}
      >
        <Icon
          name="user"
          size={18}
          strokeWidth={1.8}
          color={cancelled ? '#E5131B' : colors.primary}
        />
        <Text
          style={[styles.whoText, cancelled && styles.whoTextCancelled]}
          numberOfLines={1}
        >
          {booking.dietitianName}
        </Text>
      </View>

      {!cancelled && (
        <View style={styles.schedules}>
          {booking.previousStart && (
            <ScheduleRow
              label="Previous Schedule"
              value={formatDateTime(booking.previousStart)}
              previous
            />
          )}
          <ScheduleRow
            label="New Schedule"
            value={formatDateTime(booking.start)}
          />
        </View>
      )}

      <PrimaryButton
        title={cancelled ? 'View Bookings' : 'View Appointment'}
        style={styles.button}
        onPress={onPress}
      />
    </>
  );
}

type Props = {
  /** false while the splash / onboarding is on screen */
  canShow: () => boolean;
  onViewBookings: () => void;
  onViewAppointment: (bookingId: string) => void;
};

export default function BookingChangeAlert({
  canShow,
  onViewBookings,
  onViewAppointment,
}: Props) {
  const insets = useSafeAreaInsets();
  const { status, user } = useSession();
  const { notifications, refresh, markRead } = useNotifications();
  const { getBooking, loadBooking, refresh: refreshBookings } = useBookings();
  const [current, setCurrent] = useState<Change | null>(null);
  const [visible, setVisible] = useState(false);
  const handled = useRef(new Set<string>());
  const busy = useRef(false);
  const anim = useRef(new Animated.Value(0)).current;

  const active = status === 'signedIn' && !!user?.profile_completed;

  // re-check on open, on returning to the app, and every minute
  useEffect(() => {
    if (!active) {
      return;
    }
    const check = () => refresh().catch(() => {});
    const timer = setInterval(
      () => AppState.currentState === 'active' && check(),
      POLL_MS,
    );
    const sub = AppState.addEventListener(
      'change',
      s => s === 'active' && check(),
    );
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [active, refresh]);

  // pick the next unread change to announce
  const next = useCallback(async () => {
    if (!active || busy.current || current || !canShow()) {
      return;
    }
    const candidate = [...notifications]
      .reverse() // oldest first
      .find(
        n => !n.read && n.bookingId && !handled.current.has(n.id) && kindOf(n),
      );
    if (!candidate) {
      return;
    }
    busy.current = true;
    handled.current.add(candidate.id);
    try {
      const booking =
        (await loadBooking(candidate.bookingId!).catch(() => undefined)) ??
        getBooking(candidate.bookingId!);
      const kind = kindOf(candidate)!;
      if (
        !booking ||
        (kind === 'cancelled' && booking.cancelReason === SELF_CANCEL_REASON)
      ) {
        markRead(candidate.id); // nothing to announce
        return;
      }
      setCurrent({ kind, notification: candidate, booking });
      setVisible(true);
      refreshBookings().catch(() => {});
      Animated.timing(anim, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } finally {
      busy.current = false;
    }
  }, [
    active,
    current,
    canShow,
    notifications,
    loadBooking,
    getBooking,
    markRead,
    refreshBookings,
    anim,
  ]);

  useEffect(() => {
    next();
  }, [next]);

  // the splash may still be up when notifications arrive — look again shortly
  useEffect(() => {
    if (!active) {
      return;
    }
    const t = setInterval(() => next(), 1500);
    return () => clearInterval(t);
  }, [active, next]);

  const close = (then?: () => void) => {
    if (!current) {
      return;
    }
    markRead(current.notification.id);
    Animated.timing(anim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setVisible(false);
      setCurrent(null);
      then?.();
    });
  };

  if (!current) {
    return null;
  }

  const { kind, booking } = current;
  const cancelled = kind === 'cancelled';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => close()}
    >
      <Animated.View style={[styles.backdrop, { opacity: anim }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => close()}
          accessibilityLabel="Dismiss"
        />
      </Animated.View>
      <Animated.View
        style={[
          styles.card,
          { marginBottom: insets.bottom + 16 },
          {
            opacity: anim,
            transform: [
              {
                translateY: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [60, 0],
                }),
              },
            ],
          },
        ]}
        accessibilityViewIsModal
      >
        <ChangeCard
          kind={kind}
          booking={booking}
          onPress={() =>
            close(
              cancelled ? onViewBookings : () => onViewAppointment(booking.id),
            )
          }
        />
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.72)' },
  card: {
    marginTop: 'auto',
    marginHorizontal: 16,
    paddingHorizontal: 18,
    paddingTop: 24,
    paddingBottom: 18,
    borderRadius: 30,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  art: { marginBottom: 22 },
  title: {
    fontFamily: fonts.bold,
    fontSize: 21,
    color: colors.primary,
    textAlign: 'center',
  },
  titleCancelled: { color: '#E5131B' },
  sub: {
    marginTop: 6,
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textBody,
    textAlign: 'center',
  },
  who: {
    marginTop: 10,
    height: 38,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    maxWidth: '90%',
  },
  whoCancelled: { borderColor: '#E5131B', backgroundColor: '#FDECEC' },
  whoRescheduled: {
    borderColor: colors.primary,
    backgroundColor: colors.limeTint,
  },
  whoText: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.primary },
  whoTextCancelled: { color: '#E5131B' },
  schedules: { alignSelf: 'stretch', marginTop: 20, gap: 14 },
  schedule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 10,
  },
  scheduleOld: { backgroundColor: '#F0F2F4' },
  scheduleNew: { backgroundColor: '#EBFBE1' },
  scheduleIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleIconOld: { backgroundColor: '#DEDFE1' },
  scheduleIconNew: { backgroundColor: colors.primary },
  scheduleLabel: {
    fontFamily: fonts.bold,
    fontSize: 14.5,
    color: colors.textBody,
  },
  scheduleLabelNew: { color: colors.primary },
  scheduleValue: {
    marginTop: 4,
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textBody,
  },
  strike: { textDecorationLine: 'line-through' },
  button: { alignSelf: 'stretch', marginTop: 28 },
});
