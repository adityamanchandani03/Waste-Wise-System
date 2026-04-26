import React from "react";
import { Text, View, StyleSheet, TouchableOpacity, StyleProp, ViewStyle } from "react-native";
import { useColors } from "@/hooks/useColors";

export function Badge({ 
  text, 
  variant = "default", 
  style 
}: { 
  text: string; 
  variant?: "default" | "secondary" | "destructive" | "outline";
  style?: StyleProp<ViewStyle>;
}) {
  const colors = useColors();

  const getVariantStyles = () => {
    switch (variant) {
      case "destructive":
        return {
          backgroundColor: colors.destructive,
          color: colors.destructiveForeground,
        };
      case "secondary":
        return {
          backgroundColor: colors.secondary,
          color: colors.secondaryForeground,
        };
      case "outline":
        return {
          backgroundColor: "transparent",
          color: colors.foreground,
          borderColor: colors.border,
          borderWidth: 1,
        };
      case "default":
      default:
        return {
          backgroundColor: colors.primary,
          color: colors.primaryForeground,
        };
    }
  };

  const vStyles = getVariantStyles();

  return (
    <View style={[
      styles.badge, 
      { backgroundColor: vStyles.backgroundColor, borderColor: (vStyles as any).borderColor, borderWidth: (vStyles as any).borderWidth },
      style
    ]}>
      <Text style={[styles.text, { color: vStyles.color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 100,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});
