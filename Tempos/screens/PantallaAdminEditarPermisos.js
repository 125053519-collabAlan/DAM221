import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
import AdminHeader from '../components/AdminHeader';
import { LoadingView, ErrorView } from '../components/StateViews';
import { confirm, notify } from '../components/confirm';
import { useAdminData } from '../context/AdminDataContext';
import { PERMISSION_LABELS } from '../utils';
import { colors, spacing } from '../theme';

const ALL_PERMISSIONS = Object.keys(PERMISSION_LABELS);

export default function AdminEditPermissionsScreen({ adminId, onSaved, onGoBack, onNavigateProfile }) {
  const { admins, loading, error, reload, saveAdminPermissions } = useAdminData();
  const admin = useMemo(() => admins.find((a) => a.id === adminId), [admins, adminId]);

  const [permissions, setPermissions] = useState(admin?.adminPermissions ?? []);
  const [isActive, setIsActive] = useState(admin?.isActive ?? true);
  const [saving, setSaving] = useState(false);

  const toggle = (perm) =>
    setPermissions((prev) => (prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]));

  const changed =
    !!admin &&
    (isActive !== admin.isActive ||
      permissions.length !== admin.adminPermissions.length ||
      permissions.some((p) => !admin.adminPermissions.includes(p)));

  const save = async () => {
    if (!isActive || permissions.length === 0) {
      const ok = await confirm(
        'Confirmar cambios',
        !isActive
          ? `${admin.name} quedará desactivado y no podrá entrar al panel.`
          : `${admin.name} se quedará sin ningún permiso.`,
        'Guardar'
      );
      if (!ok) return;
    }
    setSaving(true);
    try {
      await saveAdminPermissions(admin.id, permissions, isActive);
      notify('Permisos guardados', `Se actualizó a ${admin.name}.`);
      (onSaved || onGoBack)();
    } catch (e) {
      notify('No se pudo guardar', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <AdminHeader onBack={onGoBack} onProfile={onNavigateProfile} />
      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorView message={error} onRetry={reload} />
      ) : !admin ? (
        <ErrorView message="No se encontró al administrador." />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Editar permisos administrativos</Text>
          <Text style={styles.sub}>{admin.name} ({admin.email})</Text>

          <TouchableOpacity style={[styles.statusBtn, !isActive && styles.statusBtnOff]} onPress={() => setIsActive(!isActive)}>
            <Text style={[styles.statusText, !isActive && { color: colors.danger }]}>
              Estado: {isActive ? 'Activo' : 'Desactivado'} (toca para cambiar)
            </Text>
          </TouchableOpacity>

          {ALL_PERMISSIONS.map((perm) => {
            const active = permissions.includes(perm);
            return (
              <TouchableOpacity key={perm} style={[styles.permRow, active && styles.permRowActive]} onPress={() => toggle(perm)}>
                <Text style={styles.permName}>{PERMISSION_LABELS[perm]}</Text>
                <Text style={{ fontWeight: '800', color: active ? colors.primary : '#CBD5E1' }}>✓</Text>
              </TouchableOpacity>
            );
          })}

          <TouchableOpacity style={[styles.saveBtn, (!changed || saving) && { opacity: 0.5 }]} onPress={save} disabled={!changed || saving}>
            <Text style={styles.saveText}>{saving ? 'Guardando...' : 'Guardar permisos'}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.screen, paddingBottom: 24 },
  title: { fontSize: 19, fontWeight: '800', color: colors.text },
  sub: { fontSize: 12, color: colors.textSoft, marginBottom: 12, marginTop: 2 },
  statusBtn: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, marginBottom: 12, alignItems: 'center' },
  statusBtnOff: { borderColor: colors.danger },
  statusText: { fontSize: 12, fontWeight: '700', color: colors.text },
  permRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.card, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border, marginBottom: 8 },
  permRowActive: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  permName: { fontSize: 12, fontWeight: '700', color: colors.text },
  saveBtn: { backgroundColor: colors.primary, borderRadius: 22, paddingVertical: 13, alignItems: 'center', marginTop: 10 },
  saveText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
