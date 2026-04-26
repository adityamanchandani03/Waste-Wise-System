import React from "react";
import { TouchableOpacity, View, Text, StyleSheet, TouchableOpacityProps } from "react-native";
import { useColors } from "@/hooks/useColors";

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: "default" | "destructive" | "outline" | "secondary";
  size?: "default" | "sm" | "lg";
}

export function Button({ title, variant = "default", size = "default", style, disabled, ...props }: ButtonProps) {
  const colors = useColors();

  const getVariantStyles = () => {
    switch (variant) {
      case "destructive":
        return { bg: colors.destructive, text: colors.destructiveForeground };
      case "secondary":
        return { bg: colors.secondary, text: colors.secondaryForeground };
      case "outline":
        return { bg: "transparent", text: colors.foreground, border: colors.border };
      default:
        return { bg: colors.primary, text: colors.primaryForeground };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case "sm": return { py: 8, px: 16, fontSize: 14 };
      case "lg": return { py: 16, px: 32, fontSize: 18 };
      default: return { py: 12, px: 24, fontSize: 16 };
    }
  };

  const vStyles = getVariantStyles();
  const sStyles = getSizeStyles();

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: vStyles.bg,
          paddingVertical: sStyles.py,
          paddingHorizontal: sStyles.px,
          borderRadius: colors.radius,
          borderColor: (vStyles as any).border,
          borderWidth: variant === "outline" ? 1 : 0,
          opacity: disabled ? 0.5 : 1,
        },
        style
      ]}
      disabled={disabled}
      {...props}
    >
      <Text style={[styles.text, { color: vStyles.text, fontSize: sStyles.fontSize }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  text: {
    fontWeight: "600",
  },
});
