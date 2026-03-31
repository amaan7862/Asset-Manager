import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import React, { useEffect } from "react";
import {
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/EmptyState";
import { ExpenseItem } from "@/components/ExpenseItem";
import { useGroups } from "@/context/GroupsContext";
import { useColors } from "@/hooks/useColors";

export default function GroupDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getGroup, deleteExpense } = useGroups();
  const navigation = useNavigation();

  const group = getGroup(id);

  useEffect(() => {
    if (group) {
      navigation.setOptions({ title: group.name });
    }
  }, [group?.name]);

  if (!group) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>
          Group not found
        </Text>
      </View>
    );
  }

  const totalSpent = group.expenses.reduce((sum, e) => sum + e.amount, 0);

  const handleDeleteExpense = (expId: string, desc: string) => {
    Alert.alert("Delete Expense", `Delete "${desc}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          deleteExpense(id, expId);
        },
      },
    ]);
  };

  const bottomPad = Platform.OS === "web" ? Math.max(insets.bottom, 34) : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Summary Card */}
      <View style={[styles.summaryCard, { backgroundColor: colors.primary }]}>
        <View style={styles.summaryRow}>
          <View>
            <Text style={styles.summaryLabel}>Total Spent</Text>
            <Text style={styles.summaryAmount}>₹{totalSpent.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRight}>
            <Text style={styles.summaryLabel}>Members</Text>
            <Text style={styles.summaryCount}>{group.members.length}</Text>
          </View>
        </View>
        <Text style={styles.memberList} numberOfLines={1}>
          {group.members.join("  ·  ")}
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={[styles.actions, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.primary }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push(`/group/${id}/add-expense`);
          }}
          activeOpacity={0.8}
        >
          <Feather name="plus-circle" size={18} color="#fff" />
          <Text style={styles.actionBtnText}>Add Expense</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.navyLight }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push(`/group/${id}/balances`);
          }}
          activeOpacity={0.8}
        >
          <Feather name="bar-chart-2" size={18} color="#fff" />
          <Text style={styles.actionBtnText}>View Balances</Text>
        </TouchableOpacity>
      </View>

      {/* Expenses List */}
      <FlatList
        data={[...group.expenses].reverse()}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          group.expenses.length === 0 && styles.emptyList,
          { paddingBottom: bottomPad + 20 },
        ]}
        ListHeaderComponent={
          group.expenses.length > 0 ? (
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
              {group.expenses.length} EXPENSE{group.expenses.length !== 1 ? "S" : ""}
            </Text>
          ) : null
        }
        ListEmptyComponent={
          <EmptyState
            icon="file-text"
            title="No expenses yet"
            subtitle="Add an expense to start tracking who owes whom"
          />
        }
        renderItem={({ item }) => (
          <ExpenseItem
            expense={item}
            memberCount={group.members.length}
            onDelete={() => handleDeleteExpense(item.id, item.description)}
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notFound: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  summaryCard: {
    margin: 16,
    borderRadius: 16,
    padding: 20,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  summaryLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  summaryAmount: {
    color: "#fff",
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  summaryRight: {
    alignItems: "flex-end",
  },
  summaryCount: {
    color: "#fff",
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  memberList: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  actions: {
    flexDirection: "row",
    padding: 12,
    gap: 10,
    borderBottomWidth: 1,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  actionBtnText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  list: {
    padding: 16,
  },
  emptyList: {
    flex: 1,
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    marginBottom: 12,
  },
});
