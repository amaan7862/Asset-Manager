import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGroups } from "@/context/GroupsContext";
import { useColors } from "@/hooks/useColors";

export default function AddExpenseScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getGroup, addExpense } = useGroups();
  const navigation = useNavigation();

  const group = getGroup(id);

  useEffect(() => {
    navigation.setOptions({ title: "Add Expense" });
  }, []);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(group?.members[0] ?? "");

  const amountRef = useRef<TextInput>(null);

  if (!group) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
          Group not found
        </Text>
      </View>
    );
  }

  const handleSave = () => {
    const desc = description.trim();
    const amt = parseFloat(amount.replace(",", "."));

    if (!desc) {
      Alert.alert("Missing Description", "Please enter a description.");
      return;
    }
    if (isNaN(amt) || amt <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount greater than 0.");
      return;
    }
    if (!paidBy) {
      Alert.alert("Missing Payer", "Please select who paid.");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addExpense(id, { description: desc, amount: amt, paidBy });
    router.back();
  };

  const perPerson = amount && !isNaN(parseFloat(amount))
    ? parseFloat(amount) / group.members.length
    : null;

  const bottomPad = Platform.OS === "web" ? Math.max(insets.bottom, 34) : insets.bottom;

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Description</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
            placeholder="e.g. Dinner, Hotel, Taxi..."
            placeholderTextColor={colors.mutedForeground}
            value={description}
            onChangeText={setDescription}
            returnKeyType="next"
            onSubmitEditing={() => amountRef.current?.focus()}
          />
        </View>

        {/* Amount */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Amount (₹)</Text>
          <TextInput
            ref={amountRef}
            style={[
              styles.input,
              styles.amountInput,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
            placeholder="0.00"
            placeholderTextColor={colors.mutedForeground}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            returnKeyType="done"
          />
          {perPerson !== null && (
            <View style={[styles.splitPreview, { backgroundColor: colors.accent }]}>
              <Feather name="divide" size={14} color={colors.primary} />
              <Text style={[styles.splitText, { color: colors.primary }]}>
                ₹{perPerson.toFixed(2)}/person split among {group.members.length} people
              </Text>
            </View>
          )}
        </View>

        {/* Paid By */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Paid By</Text>
          <View style={styles.paidByGrid}>
            {group.members.map((member) => (
              <TouchableOpacity
                key={member}
                style={[
                  styles.memberPill,
                  {
                    backgroundColor:
                      paidBy === member ? colors.primary : colors.card,
                    borderColor:
                      paidBy === member ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setPaidBy(member);
                }}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.memberPillText,
                    {
                      color: paidBy === member ? "#fff" : colors.foreground,
                    },
                  ]}
                >
                  {member}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Split Info */}
        <View style={[styles.infoCard, { backgroundColor: colors.muted }]}>
          <Feather name="info" size={16} color={colors.mutedForeground} />
          <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
            This expense will be split equally among all {group.members.length} members: {group.members.join(", ")}.
          </Text>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <Feather name="check" size={20} color="#fff" />
          <Text style={styles.saveBtnText}>Save Expense</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  scroll: { padding: 20 },
  section: { marginBottom: 24 },
  label: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 10,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  amountInput: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  splitPreview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
  },
  splitText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  paidByGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  memberPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 100,
    borderWidth: 1.5,
  },
  memberPillText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    marginBottom: 24,
  },
  infoText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    flex: 1,
    lineHeight: 18,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
    shadowColor: "#0d9488",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
