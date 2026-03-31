import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Group } from "@/context/GroupsContext";
import { useColors } from "@/hooks/useColors";

interface GroupCardProps {
  group: Group;
  onPress: () => void;
  onDelete: () => void;
}

export function GroupCard({ group, onPress, onDelete }: GroupCardProps) {
  const colors = useColors();

  const totalAmount = group.expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.iconContainer, { backgroundColor: colors.accent }]}>
        <Feather name="users" size={22} color={colors.primary} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
          {group.name}
        </Text>
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>
          {group.members.length} members · {group.expenses.length} expenses
        </Text>
        {totalAmount > 0 && (
          <Text style={[styles.total, { color: colors.primary }]}>
            Total: ₹{totalAmount.toFixed(2)}
          </Text>
        )}
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={onDelete}
          hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
          style={[styles.deleteBtn, { backgroundColor: colors.muted }]}
        >
          <Feather name="trash-2" size={16} color={colors.destructive} />
        </TouchableOpacity>
        <Feather name="chevron-right" size={20} color={colors.mutedForeground} style={{ marginTop: 8 }} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 2,
  },
  meta: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 2,
  },
  total: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  actions: {
    alignItems: "center",
    gap: 0,
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
