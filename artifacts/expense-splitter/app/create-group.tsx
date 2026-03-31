import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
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

export default function CreateGroupScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addGroup } = useGroups();

  const [groupName, setGroupName] = useState("");
  const [memberName, setMemberName] = useState("");
  const [members, setMembers] = useState<string[]>([]);

  const memberInputRef = useRef<TextInput>(null);

  const addMember = () => {
    const trimmed = memberName.trim();
    if (!trimmed) return;
    if (members.includes(trimmed)) {
      Alert.alert("Duplicate", `"${trimmed}" is already in the group.`);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMembers([...members, trimmed]);
    setMemberName("");
    memberInputRef.current?.focus();
  };

  const removeMember = (name: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMembers(members.filter((m) => m !== name));
  };

  const handleCreate = () => {
    const name = groupName.trim();
    if (!name) {
      Alert.alert("Missing Name", "Please enter a group name.");
      return;
    }
    if (members.length < 2) {
      Alert.alert("Not Enough Members", "Add at least 2 members to split expenses.");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const group = addGroup(name, members);
    router.replace(`/group/${group.id}`);
  };

  const bottomPad = Platform.OS === "web" ? Math.max(insets.bottom, 34) : insets.bottom;

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: bottomPad + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Group Name */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Group Name</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
            placeholder="e.g. Goa Trip, Roommates, Family..."
            placeholderTextColor={colors.mutedForeground}
            value={groupName}
            onChangeText={setGroupName}
            returnKeyType="next"
            onSubmitEditing={() => memberInputRef.current?.focus()}
          />
        </View>

        {/* Members */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            Members{members.length > 0 ? ` (${members.length})` : ""}
          </Text>
          <View style={styles.addRow}>
            <TextInput
              ref={memberInputRef}
              style={[
                styles.input,
                styles.memberInput,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
              placeholder="Enter member name..."
              placeholderTextColor={colors.mutedForeground}
              value={memberName}
              onChangeText={setMemberName}
              returnKeyType="done"
              onSubmitEditing={addMember}
            />
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
              onPress={addMember}
              activeOpacity={0.8}
            >
              <Feather name="user-plus" size={18} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Member chips */}
          {members.length > 0 && (
            <View style={styles.chips}>
              {members.map((member) => (
                <View
                  key={member}
                  style={[styles.chip, { backgroundColor: colors.accent }]}
                >
                  <Text style={[styles.chipText, { color: colors.primary }]}>
                    {member}
                  </Text>
                  <TouchableOpacity
                    onPress={() => removeMember(member)}
                    hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                  >
                    <Feather name="x" size={14} color={colors.primary} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {members.length === 0 && (
            <View style={[styles.hint, { backgroundColor: colors.muted }]}>
              <Feather name="info" size={14} color={colors.mutedForeground} />
              <Text style={[styles.hintText, { color: colors.mutedForeground }]}>
                Add at least 2 members to split expenses
              </Text>
            </View>
          )}
        </View>

        {/* Create Button */}
        <TouchableOpacity
          style={[
            styles.createBtn,
            {
              backgroundColor:
                groupName.trim() && members.length >= 2
                  ? colors.primary
                  : colors.muted,
            },
          ]}
          onPress={handleCreate}
          activeOpacity={0.8}
        >
          <Feather
            name="check-circle"
            size={20}
            color={groupName.trim() && members.length >= 2 ? "#fff" : colors.mutedForeground}
          />
          <Text
            style={[
              styles.createText,
              {
                color:
                  groupName.trim() && members.length >= 2
                    ? "#fff"
                    : colors.mutedForeground,
              },
            ]}
          >
            Create Group
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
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
  addRow: {
    flexDirection: "row",
    gap: 10,
  },
  memberInput: {
    flex: 1,
  },
  addBtn: {
    width: 50,
    height: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 100,
    gap: 6,
  },
  chipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  hint: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
    gap: 8,
  },
  hintText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
    marginTop: 8,
    shadowColor: "#0d9488",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  createText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
