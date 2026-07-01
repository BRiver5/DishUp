import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutUp,
  LinearTransition,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PhotoPicker } from '../../src/components/PhotoPicker';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { SegmentedControl } from '../../src/components/SegmentedControl';
import { SelectPills } from '../../src/components/SelectPills';
import { Stepper } from '../../src/components/Stepper';
import { errorMessage } from '../../src/api/client';
import type { Category, Difficulty } from '../../src/api/types';
import { useCreateRecipe } from '../../src/hooks/useRecipes';
import {
  CATEGORIES,
  DIFFICULTIES,
  colors,
  fonts,
  radius,
  spacing,
  type,
} from '../../src/theme';

interface Row {
  key: number;
  name: string;
  amount: string;
}
interface StepRow {
  key: number;
  instruction: string;
}

export default function AddRecipeScreen() {
  const router = useRouter();
  const create = useCreateRecipe();
  const keyRef = useRef(2);
  const nextKey = () => ++keyRef.current;

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [cookTime, setCookTime] = useState('30');
  const [servings, setServings] = useState(2);
  const [difficulty, setDifficulty] = useState<Difficulty | null>('easy');
  const [ingredients, setIngredients] = useState<Row[]>([{ key: 0, name: '', amount: '' }]);
  const [steps, setSteps] = useState<StepRow[]>([{ key: 1, instruction: '' }]);
  const [error, setError] = useState<string | null>(null);

  const updateIngredient = (key: number, field: 'name' | 'amount', value: string) =>
    setIngredients((rows) => rows.map((r) => (r.key === key ? { ...r, [field]: value } : r)));
  const addIngredient = () =>
    setIngredients((rows) => [...rows, { key: nextKey(), name: '', amount: '' }]);
  const removeIngredient = (key: number) =>
    setIngredients((rows) => (rows.length > 1 ? rows.filter((r) => r.key !== key) : rows));

  const updateStep = (key: number, value: string) =>
    setSteps((rows) => rows.map((r) => (r.key === key ? { ...r, instruction: value } : r)));
  const addStep = () => setSteps((rows) => [...rows, { key: nextKey(), instruction: '' }]);
  const removeStep = (key: number) =>
    setSteps((rows) => (rows.length > 1 ? rows.filter((r) => r.key !== key) : rows));

  function validate(): string | null {
    if (!title.trim()) return 'Please enter a recipe name.';
    if (!category) return 'Please choose a category.';
    if (!difficulty) return 'Please choose a difficulty.';
    const cleanIngredients = ingredients.filter((r) => r.name.trim());
    if (cleanIngredients.length === 0) return 'Add at least one ingredient.';
    const cleanSteps = steps.filter((r) => r.instruction.trim());
    if (cleanSteps.length === 0) return 'Add at least one step.';
    const time = Number(cookTime);
    if (!Number.isFinite(time) || time < 0) return 'Cook time must be a number.';
    return null;
  }

  function onSave() {
    const err = validate();
    setError(err);
    if (err) return;

    create.mutate(
      {
        body: {
          title: title.trim(),
          category: category!,
          cook_time_minutes: Number(cookTime) || 0,
          servings,
          difficulty: difficulty!,
          ingredients: ingredients
            .filter((r) => r.name.trim())
            .map((r) => ({ name: r.name.trim(), amount: r.amount.trim() })),
          steps: steps
            .filter((r) => r.instruction.trim())
            .map((r) => ({ instruction: r.instruction.trim() })),
        },
        photoUri,
      },
      {
        onSuccess: (recipe) => router.replace(`/recipe/${recipe.id}`),
        onError: (e) => setError(errorMessage(e)),
      },
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="close" size={26} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Add Recipe</Text>
        <View style={{ width: 26 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={8}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <PhotoPicker uri={photoUri} onChange={setPhotoUri} />

          <TextInput
            style={styles.nameInput}
            placeholder="Recipe name"
            placeholderTextColor={colors.textMuted}
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Category</Text>
          <SelectPills options={CATEGORIES} value={category} onChange={setCategory} />

          <View style={styles.twoCol}>
            <View style={styles.flex}>
              <Text style={styles.label}>Cook time (min)</Text>
              <TextInput
                style={styles.boxInput}
                keyboardType="number-pad"
                value={cookTime}
                onChangeText={(t) => setCookTime(t.replace(/[^0-9]/g, ''))}
                placeholder="30"
                placeholderTextColor={colors.textMuted}
              />
            </View>
            <View style={styles.flex}>
              <Text style={styles.label}>Servings</Text>
              <Stepper value={servings} onChange={setServings} />
            </View>
          </View>

          <Text style={styles.label}>Difficulty</Text>
          <SegmentedControl options={DIFFICULTIES} value={difficulty} onChange={setDifficulty} />

          <Text style={[styles.label, styles.sectionSpacing]}>Ingredients</Text>
          {ingredients.map((row) => (
            <Animated.View
              key={row.key}
              entering={FadeInDown.duration(220)}
              exiting={FadeOutUp.duration(180)}
              layout={LinearTransition.springify().damping(18)}
              style={styles.ingredientRow}
            >
              <TextInput
                style={[styles.rowInput, styles.flex2]}
                placeholder="Name"
                placeholderTextColor={colors.textMuted}
                value={row.name}
                onChangeText={(t) => updateIngredient(row.key, 'name', t)}
              />
              <TextInput
                style={[styles.rowInput, styles.flex1]}
                placeholder="Amount"
                placeholderTextColor={colors.textMuted}
                value={row.amount}
                onChangeText={(t) => updateIngredient(row.key, 'amount', t)}
              />
              <Pressable onPress={() => removeIngredient(row.key)} hitSlop={8} style={styles.trash}>
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </Pressable>
            </Animated.View>
          ))}
          <AddRowButton label="Add ingredient" onPress={addIngredient} />

          <Text style={[styles.label, styles.sectionSpacing]}>Steps</Text>
          {steps.map((row, i) => (
            <Animated.View
              key={row.key}
              entering={FadeInDown.duration(220)}
              exiting={FadeOutUp.duration(180)}
              layout={LinearTransition.springify().damping(18)}
              style={styles.stepRow}
            >
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>{i + 1}</Text>
              </View>
              <TextInput
                style={[styles.rowInput, styles.stepInput]}
                placeholder={`Step ${i + 1}`}
                placeholderTextColor={colors.textMuted}
                value={row.instruction}
                onChangeText={(t) => updateStep(row.key, t)}
                multiline
              />
              <Pressable onPress={() => removeStep(row.key)} hitSlop={8} style={styles.trash}>
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </Pressable>
            </Animated.View>
          ))}
          <AddRowButton label="Add step" onPress={addStep} />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton label="Save Recipe" onPress={onSave} loading={create.isPending} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function AddRowButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.addRow} hitSlop={6}>
      <Ionicons name="add-circle-outline" size={20} color={colors.text} />
      <Text style={styles.addRowText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerTitle: { fontFamily: fonts.serif, fontSize: 22, color: colors.text },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  nameInput: {
    fontFamily: fonts.serifRegular,
    fontSize: 24,
    color: colors.text,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.md,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  label: { ...type.label, marginBottom: spacing.md, marginTop: spacing.lg },
  sectionSpacing: { marginTop: spacing.xl },
  twoCol: { flexDirection: 'row', gap: spacing.lg, alignItems: 'flex-start' },
  boxInput: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    height: 52,
    paddingHorizontal: spacing.lg,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.text,
  },
  ingredientRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.sm },
  rowInput: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.text,
  },
  flex1: { flex: 1 },
  flex2: { flex: 2 },
  stepInput: { flex: 1, minHeight: 52 },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  stepBadgeText: { fontFamily: fonts.sansBold, fontSize: 14, color: colors.white },
  trash: { padding: spacing.sm, alignSelf: 'center' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  addRowText: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.text },
  errorText: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.danger,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
});
