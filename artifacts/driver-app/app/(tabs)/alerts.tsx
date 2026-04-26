import React from "react";
import { StyleSheet, Text, View, FlatList, RefreshControl } from "react-native";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

import { useListAlerts } from "@workspace/api-client-react";

export default function AlertsScreen() {
  const colors = useColors();

  const {
    data: alerts,
    isLoading,
    isError,
    refetch,
    isRefetching
  } = useListAlerts({ params: { resolved: false } } as any);

  if (isLoading) return <LoadingSpinner message="Loading alerts..." />;
  if (isError) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState
          icon="alert-triangle"
          title="Error loading alerts"
          description="Could not connect to the server."
        />
        <Button title="Retry" onPress={() => refetch()} style={{ margin: 24 }} />
      </View>
    );
  }

  const handleRefresh = async () => {
    await refetch();
  };

  const getPriorityVariant = (priority: string) => {
    switch (priority) {
      case "critical":
      case "high": return "destructive";
      case "medium": return "default";
      case "low": return "secondary";
      default: return "default";
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={alerts}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="bell-off"
            title="No active alerts"
            description="All clear. Have a safe route."
          />
        }
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <View style={styles.titleRow}>
                <Feather 
                  name={item.type === "sensor_offline" ? "wifi-off" : "alert-circle"} 
                  size={18} 
                  color={colors.cardForeground} 
                />
                <Text style={[styles.type, { color: colors.cardForeground }]}>
                  {item.type.replace("_", " ").toUpperCase()}
                </Text>
              </View>
              <Badge text={item.priority.toUpperCase()} variant={getPriorityVariant(item.priority) as any} />
            </View>
            <Text style={[styles.message, { color: colors.mutedForeground }]}>{item.message}</Text>
            <View style={styles.footer}>
              <Text style={[styles.meta, { color: colors.mutedForeground }]}>Bin #{item.binId}</Text>
              <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  type: {
    fontSize: 14,
    fontWeight: "700",
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  meta: {
    fontSize: 12,
  },
});
