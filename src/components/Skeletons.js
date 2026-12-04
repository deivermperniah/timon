import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import usePulseStyle from '@/components/usePulseStyle';
import { listStyles } from '@/components/ListSection';
import { COLORS, FONT, FONT_SIZE, RADIUS, SPACING } from '@/constants/theme';
import { contentWidth } from '@/lib/layout';

const TEXT = {
  group: { fontSize: FONT_SIZE.small, fontFamily: FONT.semibold },
  count: { fontSize: FONT_SIZE.small, fontFamily: FONT.medium },
  taskTitle: { fontSize: FONT_SIZE.body, fontFamily: FONT.medium, lineHeight: 22 },
  meta: { fontSize: FONT_SIZE.caption, fontFamily: FONT.medium },
  projectName: { fontSize: FONT_SIZE.body, fontFamily: FONT.semibold },
  projectDesc: { fontSize: FONT_SIZE.small, fontFamily: FONT.regular },
  projectCount: { fontSize: FONT_SIZE.caption, fontFamily: FONT.medium },
  header: { fontSize: FONT_SIZE.title, fontFamily: FONT.semibold },
  summary: { fontSize: FONT_SIZE.small, fontFamily: FONT.medium },
  label: { fontSize: FONT_SIZE.small, fontFamily: FONT.medium, paddingHorizontal: 2 },
  chip: { fontSize: FONT_SIZE.small, fontFamily: FONT.medium },
  addSection: { fontSize: FONT_SIZE.body, fontFamily: FONT.medium },
};

const PRIORITY_CHIPS = [{ label: 'Alta' }, { label: 'Media' }, { label: 'Baja' }];
const DATE_CHIPS = [
  { label: 'Hoy' },
  { label: 'Mañana' },
  { label: 'En una semana' },
  { label: 'Sin fecha' },
  { label: 'Elegir fecha' },
];
const STATUS_CHIPS = [
  { label: 'Sin iniciar', dot: true },
  { label: 'En proceso', dot: true },
  { label: 'Finalizado', dot: true },
];

function Pulse({ style, children }) {
  const pulseStyle = usePulseStyle();
  return (
    <Animated.View style={[style, pulseStyle]} accessibilityLabel="Cargando">
      {children}
    </Animated.View>
  );
}

function Screen({ children }) {
  return (
    <Pulse style={styles.screen}>
      <View style={contentWidth}>{children}</View>
    </Pulse>
  );
}

// Texto invisible con la misma tipografía que el real: el bloque mide lo mismo
function Ghost({ children, style, textStyle }) {
  return (
    <View style={[styles.ghost, style]}>
      <View style={styles.ghostBar} />
      <Text style={[textStyle, styles.hidden]}>{children}</Text>
    </View>
  );
}

function GroupTitleSkeleton({ title, count, right }) {
  return (
    <View style={styles.groupTitle}>
      <Ghost style={styles.center} textStyle={TEXT.group}>
        {title}
      </Ghost>
      {count != null && (
        <Ghost style={styles.center} textStyle={TEXT.count}>
          {count}
        </Ghost>
      )}
      <View style={styles.flex} />
      {right}
    </View>
  );
}

function TaskRowSkeleton({ title, meta = [], done, isLast }) {
  return (
    <View style={[styles.taskRow, !isLast && listStyles.divider]}>
      <View style={[styles.check, done && styles.checkDone]} />
      <View style={styles.taskBody}>
        <Ghost textStyle={TEXT.taskTitle}>{title}</Ghost>
        <View style={styles.meta}>
          {meta.map(([kind, text]) => (
            <View key={text} style={styles.metaItem}>
              <View style={kind === 'dot' ? styles.metaDot : styles.metaIcon} />
              <Ghost style={styles.center} textStyle={TEXT.meta}>
                {text}
              </Ghost>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function TaskGroupSkeleton({ title, rows, right }) {
  return (
    <View style={styles.group}>
      <GroupTitleSkeleton title={title} count={rows.length} right={right} />
      {rows.length > 0 && (
        <View style={listStyles.card}>
          {rows.map((row, i) => (
            <TaskRowSkeleton key={row.title} {...row} isLast={i === rows.length - 1} />
          ))}
        </View>
      )}
    </View>
  );
}

function SegmentedSkeleton() {
  return (
    <View style={styles.segmented}>
      <View style={[styles.segment, styles.segmentActive]} />
      <View style={styles.segment} />
    </View>
  );
}

function FieldSkeleton({ label, children }) {
  return (
    <View style={styles.field}>
      <Ghost textStyle={TEXT.label}>{label}</Ghost>
      {children}
    </View>
  );
}

function ChipsSkeleton({ options }) {
  return (
    <View style={styles.chips}>
      {options.map((o) => (
        <View key={o.label} style={styles.chip}>
          <View style={o.dot ? styles.chipDot : styles.chipIcon} />
          <Text style={[TEXT.chip, styles.hidden]}>{o.label}</Text>
        </View>
      ))}
    </View>
  );
}

// Hoy: tareas generales (solo título) y de proyectos (estado + proyecto)
export function TaskListSkeleton() {
  return (
    <Screen>
      <TaskGroupSkeleton title="Generales" rows={[{ title: 'Lavar la ropa' }, { title: 'Pagar el internet' }]} />
      <TaskGroupSkeleton
        title="Proyectos"
        rows={[
          { title: 'Revisar UI a detalle', meta: [['dot', 'Sin iniciar'], ['icon', 'Proyecto']] },
          { title: 'Esqueleton vista imágenes', meta: [['dot', 'En proceso'], ['icon', 'Proyecto']] },
        ]}
      />
    </Screen>
  );
}

// Generales: Pendientes (con fecha)
export function GeneralTasksSkeleton() {
  return (
    <Screen>
      <TaskGroupSkeleton
        title="Pendientes"
        rows={[
          { title: 'Lavar la ropa', meta: [['icon', 'Mañana']] },
          { title: 'Comprar víveres', meta: [['icon', '12 dic']] },
          { title: 'Llamar al banco', meta: [['icon', 'Hoy']] },
          { title: 'Pagar el internet', meta: [['icon', '15 dic']] },
        ]}
      />
    </Screen>
  );
}

// Completadas: una sola lista sin título, con el círculo relleno
export function CompletedTasksSkeleton() {
  const rows = [
    { title: 'Lavar la ropa', meta: [['icon', 'Ayer']] },
    { title: 'Comprar víveres', meta: [['icon', '28 nov']] },
    { title: 'Llamar al banco', meta: [['icon', 'Sin fecha']] },
    { title: 'Pagar el internet', meta: [['icon', '25 nov']] },
  ];
  return (
    <Screen>
      <View style={listStyles.card}>
        {rows.map((row, i) => (
          <TaskRowSkeleton key={row.title} {...row} done isLast={i === rows.length - 1} />
        ))}
      </View>
    </Screen>
  );
}

// Finalizadas hoy: generales y de proyectos con el círculo relleno
export function DoneTodaySkeleton() {
  return (
    <Screen>
      <TaskGroupSkeleton
        title="Generales"
        rows={[
          { title: 'Lavar la ropa', meta: [['icon', 'Hoy']], done: true },
          { title: 'Pagar el internet', meta: [['icon', 'Sin fecha']], done: true },
        ]}
      />
      <TaskGroupSkeleton
        title="Proyectos"
        rows={[
          { title: 'Revisar UI a detalle', meta: [['icon', 'Hoy'], ['icon', 'Proyecto']], done: true },
          { title: 'Conectar la API', meta: [['icon', 'Ayer'], ['icon', 'Proyecto']], done: true },
        ]}
      />
    </Screen>
  );
}

export function ProjectListSkeleton() {
  const projects = [
    ['Proyecto', 'Descripción del proyecto'],
    ['Otro proyecto', 'Una descripción más larga'],
    ['Proyecto', 'Descripción'],
  ];
  return (
    <Screen>
      <View style={styles.projectList}>
        {projects.map(([name, desc], i) => (
          <View key={i} style={styles.projectCard}>
            <View style={styles.projectTop}>
              <View style={styles.projectIcon} />
              <View style={styles.projectTexts}>
                <Ghost textStyle={TEXT.projectName}>{name}</Ghost>
                <Ghost textStyle={TEXT.projectDesc}>{desc}</Ghost>
              </View>
              <View style={styles.chevron} />
            </View>
            <View style={styles.projectProgress}>
              <View style={styles.track} />
              <View style={styles.projectCount}>
                <Ghost style={styles.end} textStyle={TEXT.projectCount}>
                  0/0
                </Ghost>
              </View>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}

// Título del encabezado del detalle de proyecto
export function HeaderTitleSkeleton() {
  return (
    <Pulse>
      <Ghost textStyle={TEXT.header}>Nombre del proyecto</Ghost>
    </Pulse>
  );
}

export function ProjectDetailSkeleton() {
  const menu = (
    <View style={styles.iconButton}>
      <View style={styles.menuIcon} />
    </View>
  );
  return (
    <Screen>
      <View style={styles.toolbar}>
        <View style={styles.toolbarSegmented}>
          <SegmentedSkeleton />
        </View>
        <Ghost style={styles.summary} textStyle={TEXT.summary}>
          0/0
        </Ghost>
      </View>
      <TaskGroupSkeleton
        title="Sección"
        right={menu}
        rows={[
          { title: 'Revisar UI a detalle', meta: [['dot', 'Sin iniciar'], ['icon', 'Sin fecha']] },
          { title: 'Esqueleton vista imágenes', meta: [['dot', 'En proceso'], ['icon', 'Mañana']] },
        ]}
      />
      <TaskGroupSkeleton
        title="Otra sección"
        right={menu}
        rows={[{ title: 'Conectar la API', meta: [['dot', 'Sin iniciar'], ['icon', 'Sin fecha']] }]}
      />
      <View style={styles.addSection}>
        <View style={styles.addIcon} />
        <Ghost style={styles.center} textStyle={TEXT.addSection}>
          Nueva sección
        </Ghost>
      </View>
    </Screen>
  );
}

// Formulario de tarea con los mismos campos que mostrará según cómo se abrió
export function TaskFormSkeleton({ isNew, destination, inProject, lockToday }) {
  return (
    <Screen>
      <View style={styles.form}>
        <FieldSkeleton label="Título">
          <View style={styles.input} />
        </FieldSkeleton>
        <FieldSkeleton label="Notas">
          <View style={[styles.input, styles.inputMultiline]} />
        </FieldSkeleton>
        {destination && (
          <FieldSkeleton label="Pertenece a">
            <SegmentedSkeleton />
          </FieldSkeleton>
        )}
        {inProject && (
          <FieldSkeleton label="Proyecto">
            <View style={styles.locked} />
          </FieldSkeleton>
        )}
        {inProject && (
          <FieldSkeleton label="Estado">
            <ChipsSkeleton options={STATUS_CHIPS} />
          </FieldSkeleton>
        )}
        <FieldSkeleton label="Prioridad">
          <ChipsSkeleton options={PRIORITY_CHIPS} />
        </FieldSkeleton>
        <FieldSkeleton label="Fecha límite">
          {lockToday ? <View style={styles.locked} /> : <ChipsSkeleton options={DATE_CHIPS} />}
        </FieldSkeleton>
        <View style={styles.actions}>
          <View style={styles.button} />
          {!isNew && <View style={styles.button} />}
        </View>
      </View>
    </Screen>
  );
}

export function ProjectFormSkeleton() {
  return (
    <Screen>
      <View style={styles.form}>
        <FieldSkeleton label="Nombre">
          <View style={styles.input} />
        </FieldSkeleton>
        <FieldSkeleton label="Descripción">
          <View style={[styles.input, styles.inputMultiline]} />
        </FieldSkeleton>
        <FieldSkeleton label="Color">
          <View style={styles.swatches}>
            {Array.from({ length: 7 }, (_, i) => (
              <View key={i} style={styles.swatch}>
                <View style={styles.swatchFill} />
              </View>
            ))}
          </View>
        </FieldSkeleton>
        <View style={styles.actions}>
          <View style={styles.button} />
          <View style={styles.button} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: SPACING.md,
  },
  flex: {
    flex: 1,
  },
  ghost: {
    alignSelf: 'flex-start',
    flexShrink: 1,
  },
  ghostBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '15%',
    bottom: '15%',
    borderRadius: 4,
    backgroundColor: COLORS.surfaceAlt,
  },
  hidden: {
    color: 'transparent',
  },
  center: {
    alignSelf: 'center',
  },
  end: {
    alignSelf: 'flex-end',
  },
  group: {
    marginBottom: SPACING.lg,
  },
  groupTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: SPACING.xs,
    marginBottom: 8,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
  },
  check: {
    width: 22,
    height: 22,
    marginTop: 1,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: COLORS.surfaceAlt,
  },
  checkDone: {
    borderColor: COLORS.surfaceAlt,
    backgroundColor: COLORS.surfaceAlt,
  },
  taskBody: {
    flex: 1,
    gap: 6,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 12,
    rowGap: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: '100%',
  },
  metaIcon: {
    width: 13,
    height: 13,
    borderRadius: 3,
    backgroundColor: COLORS.surfaceAlt,
  },
  metaDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceAlt,
  },
  iconButton: {
    padding: SPACING.xs,
  },
  menuIcon: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceAlt,
  },
  projectList: {
    gap: SPACING.sm,
  },
  projectCard: {
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  projectTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  projectIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceAlt,
  },
  projectTexts: {
    flex: 1,
    gap: 2,
  },
  chevron: {
    width: 18,
    height: 18,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceAlt,
  },
  projectProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceAlt,
  },
  projectCount: {
    minWidth: 40,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  toolbarSegmented: {
    flex: 1,
    maxWidth: 280,
  },
  summary: {
    alignSelf: 'center',
    marginLeft: 'auto',
  },
  segmented: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  segment: {
    flex: 1,
    height: 34,
    borderRadius: RADIUS.pill,
  },
  segmentActive: {
    backgroundColor: COLORS.surfaceAlt,
  },
  addSection: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
  },
  addIcon: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceAlt,
  },
  form: {
    gap: SPACING.lg,
  },
  field: {
    gap: 8,
  },
  input: {
    minHeight: 44,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
  },
  inputMultiline: {
    minHeight: 96,
  },
  locked: {
    minHeight: 44,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
  },
  chipIcon: {
    width: 14,
    height: 14,
  },
  chipDot: {
    width: 8,
    height: 8,
  },
  swatches: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  swatch: {
    padding: 3,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  swatchFill: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceAlt,
  },
  actions: {
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  button: {
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceAlt,
  },
});
