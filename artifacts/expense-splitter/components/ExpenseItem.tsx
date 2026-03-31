import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { Expense } from "@/context/GroupsContext";
import { useColors } from "@/hooks/useColors";

interface ExpenseItemProps {
  expense: Expense;
  memberCount: number;
  onDelete: () => void;
}

export function ExpenseItem({ expense, memberCount, onDelete }: ExpenseItemProps) {
  const colors = useColors();
  const share = expense.amount / expense.splitAmong.length;
  const date = new Date(expense.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });

  return (
    <View style={[styles.item, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.iconWrap, { backgroundColor: colors.muted }]}>
        <Feather name="file-text" size={18} color={colors.primary} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.desc, { color: colors.foreground }]} numberOfLines={1}>
          {expense.description}
        </Text>
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>
          Paid by {expense.paidBy} · {date}
        </Text>
        <Text style={[styles.split, { color: colors.mutedForeground }]}>
          ₹{share.toFixed(2)}/person
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.amount, { color: colors.foreground }]}>
          ₹{expense.amount.toFixed(2)}
        </Text>
        <TouchableOpacity
          onPress={onDelete}
          style={[styles.delBtn, { backgroundColor: colors.muted }]}
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
        >
          <Feather name="trash-2" size={14} color={colors.destructive} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  desc: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 2,
  },
  meta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginBottom: 2,
  },
  split: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  right: {
    alignItems: "flex-end",
    gap: 8,
  },
  amount: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  delBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
});
