import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useEffect } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGroups } from "@/context/GroupsContext";
import { useColors } from "@/hooks/useColors";

export default function BalancesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getGroup, calculateBalances } = useGroups();
  const navigation = useNavigation();

  const group = getGroup(id);

  useEffect(() => {
    navigation.setOptions({ title: "Balances" });
  }, []);

  if (!group) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
          Group not found
        </Text>
      </View>
    );
  }

  const balances = calculateBalances(group);

  // Per-person summary
  const totalPaid: Record<string, number> = {};
  const totalShare: Record<string, number> = {};
  group.members.forEach((m) => {
    totalPaid[m] = 0;
    totalShare[m] = 0;
  });
  group.expenses.forEach((e) => {
    totalPaid[e.paidBy] = (totalPaid[e.paidBy] ?? 0) + e.amount;
    const share = e.amount / e.splitAmong.length;
    e.splitAmong.forEach((m) => {
      totalShare[m] = (totalShare[m] ?? 0) + share;
    });
  });

  const totalSpent = group.expenses.reduce((s, e) => s + e.amount, 0);
  const bottomPad = Platform.OS === "web" ? Math.max(insets.bottom, 34) : insets.bottom;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomPad + 20 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Summary Header */}
      <View style={[styles.summaryCard, { backgroundColor: colors.primary }]}>
        <Text style={styles.summaryLabel}>GROUP TOTAL</Text>
        <Text style={styles.summaryAmount}>₹{totalSpent.toFixed(2)}</Text>
        <Text style={styles.summaryMeta}>
          {group.expenses.length} expense{group.expenses.length !== 1 ? "s" : ""} · {group.members.length} members
        </Text>
      </View>

      {/* Who Owes Whom */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          WHO OWES WHOM
        </Text>
        {balances.length === 0 ? (
          <View style={[styles.settledCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.settledIcon, { backgroundColor: colors.accent }]}>
              <Feather name="check-circle" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.settledTitle, { color: colors.foreground }]}>
              All Settled Up!
            </Text>
            <Text style={[styles.settledSub, { color: colors.mutedForeground }]}>
              {group.expenses.length === 0
                ? "No expenses have been added yet."
                : "Everyone is even. No payments needed."}
            </Text>
          </View>
        ) : (
          <View style={styles.balanceList}>
            {balances.map((b, i) => (
              <View
                key={i}
                style={[
                  styles.balanceRow,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                {/* From */}
                <View style={styles.personWrap}>
                  <View style={[styles.avatar, { backgroundColor: "#FEE2E2" }]}>
                    <Text style={[styles.avatarText, { color: "#DC2626" }]}>
                      {b.from[0].toUpperCase()}
                    </Text>
                  </View>
                  <Text
                    style={[styles.personName, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {b.from}
                  </Text>
                </View>

                {/* Arrow + Amount */}
                <View style={styles.arrowSection}>
                  <Text style={[styles.owesAmount, { color: colors.destructive }]}>
                    ₹{b.amount.toFixed(2)}
                  </Text>
                  <View style={styles.arrowRow}>
                    <View style={[styles.arrowLine, { backgroundColor: colors.border }]} />
                    <Feather name="arrow-right" size={16} color={colors.mutedForeground} />
                  </View>
                </View>

                {/* To */}
                <View style={[styles.personWrap, styles.personRight]}>
                  <View style={[styles.avatar, { backgroundColor: "#D1FAE5" }]}>
                    <Text style={[styles.avatarText, { color: "#059669" }]}>
                      {b.to[0].toUpperCase()}
                    </Text>
                  </View>
                  <Text
                    style={[styles.personName, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {b.to}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Per Person Breakdown */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          PER PERSON BREAKDOWN
        </Text>
        {group.members.map((member) => {
          const paid = totalPaid[member] ?? 0;
          const owed = totalShare[member] ?? 0;
          const net = paid - owed;
          const isPositive = net > 0.01;
          const isNegative = net < -0.01;

          return (
            <View
              key={member}
              style={[
                styles.personCard,
                {
                  backgroundColor: colors.card,
                  borderColor: isPositive
                    ? "#10b981"
                    : isNegative
                    ? "#ef4444"
                    : colors.border,
                  borderLeftWidth: 3,
                },
              ]}
            >
              <View style={styles.personHeader}>
                <View
                  style={[
                    styles.personAvatar,
                    {
                      backgroundColor: isPositive
                        ? "#D1FAE5"
                        : isNegative
                        ? "#FEE2E2"
                        : colors.muted,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.personAvatarText,
                      {
                        color: isPositive
                          ? "#059669"
                          : isNegative
                          ? "#DC2626"
                          : colors.mutedForeground,
                      },
                    ]}
                  >
                    {member[0].toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.personCardName, { color: colors.foreground }]}>
                  {member}
                </Text>
                <View style={styles.netWrap}>
                  <Text
                    style={[
                      styles.netAmount,
                      {
                        color: isPositive
                          ? colors.success
                          : isNegative
                          ? colors.destructive
                          : colors.mutedForeground,
                      },
                    ]}
                  >
                    {isPositive ? "+" : ""}
                    {net.toFixed(2) === "0.00" && !isPositive && !isNegative
                      ? "Settled"
                      : `₹${Math.abs(net).toFixed(2)}`}
                  </Text>
                  {(isPositive || isNegative) && (
                    <Text
                      style={[
                        styles.netLabel,
                        {
                          color: isPositive ? colors.success : colors.destructive,
                        },
                      ]}
                    >
                      {isPositive ? "gets back" : "owes"}
                    </Text>
                  )}
                </View>
              </View>
              <View style={[styles.personStats, { borderTopColor: colors.border }]}>
                <View style={styles.stat}>
                  <Text style={[styles.statValue, { color: colors.foreground }]}>
                    ₹{paid.toFixed(2)}
                  </Text>
                  <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                    Paid
                  </Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                <View style={styles.stat}>
                  <Text style={[styles.statValue, { color: colors.foreground }]}>
                    ₹{owed.toFixed(2)}
                  </Text>
                  <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                    Share
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  summaryCard: {
    margin: 16,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
  },
  summaryLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  summaryAmount: {
    color: "#fff",
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  summaryMeta: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    marginBottom: 12,
  },
  settledCard: {
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    borderWidth: 1,
  },
  settledIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  settledTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    marginBottom: 6,
  },
  settledSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  balanceList: { gap: 10 },
  balanceRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
  },
  personWrap: {
    alignItems: "center",
    width: 72,
  },
  personRight: {
    alignItems: "center",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  personName: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
    maxWidth: 72,
  },
  arrowSection: {
    flex: 1,
    alignItems: "center",
  },
  owesAmount: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  arrowRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    justifyContent: "center",
  },
  arrowLine: {
    flex: 1,
    height: 1.5,
  },
  personCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    overflow: "hidden",
  },
  personHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  personAvatar: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  personAvatarText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  personCardName: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  netWrap: {
    alignItems: "flex-end",
  },
  netAmount: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  netLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  personStats: {
    flexDirection: "row",
    borderTopWidth: 1,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
  },
  statValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    marginVertical: 8,
  },
});
