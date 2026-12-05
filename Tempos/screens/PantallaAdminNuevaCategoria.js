import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Switch, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import Screen from '../components/Screen';
import AdminHeader from '../components/AdminHeader';
import { LoadingView } from '../components/StateViews';
import { notify } from '../components/confirm';
import { useAdminData } from '../context/AdminDataContext';
import { colors, spacing } from '../theme';

const ICON_OPTIONS = ['🗣️', '💻', '🎨', '📷', '🎵', '📐', '🍳', '🏋️'];
const COLOR_OPTIONS = ['#0284C7', '#0EA5E9', '#854D0E', '#DC2626', '#EA580C', '#059669'];

/**
 * Sirve para crear y para editar. Si recibe categoryId carga esa categoría y guarda cambios.
 */
export default function AdminNuevaCategoriaScreen({ categoryId, onNavigateBack, onSaved, onNavigateProfile }) {
  const { categories, loading, createCategory, updateCategory } = useAdminData();
  const editing = useMemo(() => categories.find((c) => c.id === categoryId), [categories, categoryId]);

  const [name, setName] = useState(editing?.name ?? '');
  const [selectedIcon, setSelectedIcon] = useState(editing?.icon ?? ICON_OPTIONS[0]);
  const [selectedColor, setSelectedColor] = useState(editing?.color ?? COLOR_OPTIONS[0]);
  const [description, setDescription] = useState(editing?.description ?? '');
  const [isActive, setIsActive] = useState(editing?.active ?? true);
  const [saving, setSaving] = useState(false);

  if (loading) {
    return (
      <Screen>
        <AdminHeader onBack={onNavigateBack} onProfile={onNavigateProfile} />
        <LoadingView />
      </Screen>
    );
  }

  const save = async () => {
    if (!name.trim()) {
      notify('Falta el nombre', 'Escribe el nombre de la categoría.');
      return;
    }
    setSaving(true);
    try {
      const payload = { name, icon: selectedIcon, color: selectedColor, description, active: isActive };
      if (editing) await updateCategory(editing.id, payload);
      else await createCategory(payload);
      (onSaved || onNavigateBack)();
    } catch (e) {
      notify('No se pudo guardar', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <AdminHeader onBack={onNavigateBack} onProfile={onNavigateProfile} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.mainTitle}>{editing ? 'Editar categoría' : 'Nueva categoría'}</Text>

          <View style={styles.previewSection}>
            <View style={styles.previewHeader}>
              <Text style={styles.previewTag}>VISTA PREVIA EN TIEMPO REAL</Text>
              <Text style={styles.previewStatus}>{isActive ? '● Activa' : '○ Inactiva'}</Text>
            </View>
            <View style={styles.previewCard}>
              <View style={[styles.previewIconBox, { backgroundColor: selectedColor }]}>
                <Text style={styles.previewIcon}>{selectedIcon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.previewName}>{name || 'Nombre de la categoría'}</Text>
                <Text style={styles.previewDesc} numberOfLines={1}>{description || 'Descripción...'}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
          </View>

          <View style={styles.form}>
            <View>
              <Text style={styles.label}>Nombre de la categoría</Text>
              <View style={styles.inputBox}>
                <Text style={styles.fieldIcon}>🏷️</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="Ej. Idiomas y Lenguaje"
                  placeholderTextColor={colors.textMuted}
                  maxLength={40}
                />
              </View>
            </View>

            <View>
              <Text style={styles.label}>Ícono representativo</Text>
              <View style={styles.optionsRow}>
                {ICON_OPTIONS.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[styles.iconOption, selectedIcon === icon && styles.iconOptionSel]}
                    onPress={() => setSelectedIcon(icon)}
                  >
                    <Text style={styles.optionEmoji}>{icon}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View>
              <Text style={styles.label}>Color distintivo</Text>
              <View style={styles.optionsRow}>
                {COLOR_OPTIONS.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[styles.colorCircle, { backgroundColor: color }, selectedColor === color && styles.colorCircleSel]}
                    onPress={() => setSelectedColor(color)}
                  />
                ))}
              </View>
            </View>

            <View>
              <Text style={styles.label}>Descripción</Text>
              <View style={styles.textAreaBox}>
                <TextInput
                  style={styles.textArea}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Intercambio de conversación y gramática..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                  textAlignVertical="top"
                  maxLength={120}
                />
              </View>
            </View>

            <View style={styles.switchCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchTitle}>Activa para intercambios</Text>
                <Text style={styles.switchSub}>Visible de inmediato en el catálogo</Text>
              </View>
              <Switch value={isActive} onValueChange={setIsActive} trackColor={{ false: '#CBD5E1', true: colors.primary }} thumbColor="#FFFFFF" />
            </View>

            <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.6 }]} onPress={save} disabled={saving} activeOpacity={0.85}>
              <Text style={styles.saveText}>{saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Guardar categoría'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={onNavigateBack}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.screen, paddingBottom: 32 },
  mainTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 14 },
  previewSection: { backgroundColor: colors.card, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 16 },
  previewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  previewTag: { fontSize: 10, fontWeight: '700', color: colors.textSoft, letterSpacing: 0.5 },
  previewStatus: { fontSize: 10, fontWeight: '700', color: colors.primary },
  previewCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bg, borderRadius: 14, padding: 10, borderWidth: 1, borderColor: colors.border },
  previewIconBox: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  previewIcon: { fontSize: 18 },
  previewName: { fontSize: 13, fontWeight: '700', color: colors.text },
  previewDesc: { fontSize: 11, color: colors.textSoft },
  chevron: { fontSize: 16, color: colors.textMuted },
  form: { gap: 14 },
  label: { fontSize: 12, fontWeight: '600', color: '#334155', marginBottom: 6 },
  inputBox: { flexDirection: 'row', alignItems: 'center', height: 44, backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12 },
  fieldIcon: { fontSize: 14, marginRight: 8 },
  input: { flex: 1, fontSize: 13, color: colors.text, paddingVertical: 0 },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  iconOption: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  iconOptionSel: { borderColor: colors.primary, backgroundColor: colors.primaryLight, borderWidth: 1.5 },
  optionEmoji: { fontSize: 18 },
  colorCircle: { width: 34, height: 34, borderRadius: 17 },
  colorCircleSel: { borderWidth: 3, borderColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 3 },
  textAreaBox: { backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 10, height: 76 },
  textArea: { flex: 1, fontSize: 12.5, color: colors.text, lineHeight: 18 },
  switchCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 12 },
  switchTitle: { fontSize: 12.5, fontWeight: '700', color: colors.text, marginBottom: 2 },
  switchSub: { fontSize: 10.5, color: colors.textSoft },
  saveBtn: { height: 46, backgroundColor: colors.primary, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 4, elevation: 3 },
  saveText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  cancelBtn: { height: 38, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontSize: 13, fontWeight: '600', color: colors.textSoft },
});
