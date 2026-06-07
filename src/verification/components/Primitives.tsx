import { PropsWithChildren } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { palette } from '../ui/design';

export function Page({ children }: PropsWithChildren) {
  return <View style={styles.page}>{children}</View>;
}

export function Card({ children }: PropsWithChildren) {
  return <View style={styles.card}>{children}</View>;
}

export function Title({ children }: PropsWithChildren) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Body({ children }: PropsWithChildren) {
  return <Text style={styles.body}>{children}</Text>;
}

export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput {...props} autoCapitalize="none" style={[styles.input, error ? styles.inputError : null]} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export function Button({ children, onPress, disabled, variant = 'primary' }: PropsWithChildren<{ onPress?: () => void; disabled?: boolean; variant?: 'primary' | 'secondary' | 'danger' }>) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' ? styles.secondaryButton : null,
        variant === 'danger' ? styles.dangerButton : null,
        disabled ? styles.disabled : null,
        pressed && !disabled ? styles.pressed : null
      ]}
    >
      <Text style={[styles.buttonText, variant === 'secondary' ? styles.secondaryText : null]}>{children}</Text>
    </Pressable>
  );
}

export function InlineNotice({ tone = 'info', children }: PropsWithChildren<{ tone?: 'info' | 'success' | 'warning' | 'danger' }>) {
  return <Text style={[styles.notice, styles[`${tone}Notice`]]}>{children}</Text>;
}

export function BusyLabel({ label = 'Loading' }: { label?: string }) {
  return (
    <View style={styles.busy}>
      <ActivityIndicator />
      <Text style={styles.body}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: palette.background, padding: 16, gap: 16 },
  card: { backgroundColor: palette.surface, borderColor: palette.line, borderWidth: 1, borderRadius: 18, padding: 16, gap: 12 },
  title: { color: palette.ink, fontSize: 24, fontWeight: '700' },
  body: { color: palette.muted, fontSize: 14, lineHeight: 20 },
  fieldWrap: { gap: 6 },
  label: { color: palette.ink, fontSize: 13, fontWeight: '600' },
  input: { borderColor: palette.line, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: palette.surface, color: palette.ink },
  inputError: { borderColor: palette.danger },
  error: { color: palette.danger, fontSize: 12 },
  button: { backgroundColor: palette.primary, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14, alignItems: 'center' },
  secondaryButton: { backgroundColor: palette.surface, borderColor: palette.primary, borderWidth: 1 },
  dangerButton: { backgroundColor: palette.danger },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85 },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
  secondaryText: { color: palette.primary },
  notice: { borderRadius: 12, overflow: 'hidden', padding: 10, fontSize: 13, lineHeight: 18 },
  infoNotice: { color: palette.ink, backgroundColor: '#E0F2FE' },
  successNotice: { color: palette.success, backgroundColor: '#D1FAE5' },
  warningNotice: { color: palette.warning, backgroundColor: '#FEF3C7' },
  dangerNotice: { color: palette.danger, backgroundColor: '#FEE2E2' },
  busy: { flexDirection: 'row', alignItems: 'center', gap: 10 }
});
