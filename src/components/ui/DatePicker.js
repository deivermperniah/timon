import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Chips, IconButton } from '@/components/ui';
import { localDate, parseYmd, today, ymd } from '@/lib/dates';
import { MONTHS_LONG, formatDue } from '@/lib/format';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING } from '@/constants/theme';

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const PICK = '__pick__';

// Días a mostrar en la cuadrícula del mes (semana empieza en lunes; null = hueco)
function monthCells(year, month) {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells = Array(offset).fill(null);
  for (let d = 1; d <= days; d++) cells.push(ymd(new Date(year, month, d)));
  while (cells.length % 7) cells.push(null);
  return cells;
}

function Calendar({ value, onSelect }) {
  const base = value ? parseYmd(value) : new Date();
  const [cursor, setCursor] = useState({ year: base.getFullYear(), month: base.getMonth() });
  const t0 = today();

  const move = (delta) =>
    setCursor(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  return (
    <View style={styles.calendar}>
      <View style={styles.calHeader}>
        <IconButton icon="chevron-back" label="Mes anterior" size={20} color={COLORS.textSoft} onPress={() => move(-1)} />
        <Text style={styles.calTitle}>
          {MONTHS_LONG[cursor.month].charAt(0).toUpperCase() + MONTHS_LONG[cursor.month].slice(1)} {cursor.year}
        </Text>
        <IconButton icon="chevron-forward" label="Mes siguiente" size={20} color={COLORS.textSoft} onPress={() => move(1)} />
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((d) => (
          <View key={d} style={styles.cell}>
            <Text style={styles.weekday}>{d}</Text>
          </View>
        ))}
        {monthCells(cursor.year, cursor.month).map((day, i) => {
          if (!day) return <View key={`e${i}`} style={styles.cell} />;
          const selected = day === value;
          const isToday = day === t0;
          return (
            <View key={day} style={styles.cell}>
              <Pressable
                onPress={() => onSelect(day)}
                accessibilityRole="button"
                accessibilityLabel={formatDue(day)}
                accessibilityState={{ selected }}
                style={({ pressed }) => [
                  styles.day,
                  isToday && styles.dayToday,
                  selected && styles.daySelected,
                  pressed && !selected && styles.dayPressed,
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    day < t0 && styles.dayPast,
                    isToday && styles.dayTodayText,
                    selected && styles.daySelectedText,
                  ]}
                >
                  {Number(day.slice(8))}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// Fecha límite: atajos rápidos + calendario desplegable. value = "AAAA-MM-DD" o ''.
export default function DatePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const quick = [
    { value: today(), label: 'Hoy', icon: 'today-outline' },
    { value: localDate(1), label: 'Mañana', icon: 'sunny-outline' },
    { value: localDate(7), label: 'En una semana', icon: 'calendar-outline' },
    { value: '', label: 'Sin fecha', icon: 'remove-circle-outline' },
  ];
  const custom = !!value && !quick.some((q) => q.value === value);

  const options = [
    ...quick,
    { value: PICK, label: custom ? formatDue(value) : 'Elegir fecha', icon: open ? 'chevron-up' : 'calendar-number-outline' },
  ];

  const onChip = (v) => {
    if (v === PICK) return setOpen((o) => !o);
    setOpen(false);
    onChange(v);
  };

  return (
    <View style={styles.container}>
      <Chips options={options} value={custom ? PICK : value} onChange={onChip} />
      {open && (
        <Calendar
          value={value}
          onSelect={(day) => {
            onChange(day);
            setOpen(false);
          }}
        />
      )}
    </View>
  );
}

const CELL = `${100 / 7}%`;

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  calendar: {
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  calHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: SPACING.xs,
  },
  calTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.body,
    fontFamily: FONT.semibold,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: CELL,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekday: {
    color: COLORS.textSubtle,
    fontSize: FONT_SIZE.caption,
    fontFamily: FONT.semibold,
  },
  day: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayPressed: {
    backgroundColor: COLORS.surfaceAlt,
  },
  dayToday: {
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  daySelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayText: {
    color: COLORS.text,
    fontSize: FONT_SIZE.small,
    fontFamily: FONT.medium,
    fontVariant: ['tabular-nums'],
  },
  dayPast: {
    color: COLORS.textSubtle,
  },
  dayTodayText: {
    color: COLORS.primary,
  },
  daySelectedText: {
    color: COLORS.onPrimary,
    fontFamily: FONT.semibold,
  },
});
