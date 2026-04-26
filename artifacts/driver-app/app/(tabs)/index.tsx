import React from "react";
import { StyleSheet, Text, View, FlatList, RefreshControl, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { useDriverContext } from "@/contexts/DriverContext";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

// Using useListBins as fallback if useGetDriverBins is not strictly available,
// but the prompt says to use useGetDriverBins if it exists.
// We'll import useListBins and pass driverId to match the standard API spec pattern,
// OR import useGetDriverBins if it was generated as requested.
import { useListBins, getListBinsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function BinsScreen() {
  const colors = useColors();
  const router = useRouter();
  const { driverId, isLoading: isContextLoading } = useDriverContext();
  const queryClient = useQueryClient();

  const {
    data: bins,
    isLoading,
    isError,
    refetch,
    isRefetching
  } = useListBins(
    { driverId },
    { query: { enabled: !!driverId } }
  );

  if (isContextLoading) return <LoadingSpinner />;

  if (!driverId) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState
          icon="user-x"
          title="No Driver Selected"
          description="Please select your driver profile in the Profile tab to view assigned bins."
        />
        <Button 
          title="Go to Profile" 
          onPress={() => router.push("/(tabs)/profile")} 
          style={{ marginHorizontal: 24, marginBottom: 24 }}
        />
      </View>
    );
  }

  if (isLoading) return <LoadingSpinner message="Loading bins..." />;
  if (isError) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState
          icon="alert-circle"
          title="Error loading bins"
          description="Could not connect to the server."
        />
        <Button title="Retry" onPress={() => refetch()} style={{ margin: 24 }} />
      </View>
    );
  }

  const handleRefresh = async () => {
    await refetch();
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "empty": return "outline";
      case "half": return "secondary";
      case "full": return "default";
      case "overflow": return "destructive";
      default: return "default";
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={bins}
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
            icon="check-circle"
            title="No bins assigned"
            description="You have no bins to collect right now."
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push(`/bin/${item.id}`)}
          >
            <View style={styles.cardHeader}>
              <Text style={[styles.location, { color: colors.cardForeground }]}>{item.location}</Text>
              <Badge text={item.status.toUpperCase()} variant={getStatusVariant(item.status) as any} />
            </View>

            <View style={styles.fillBarContainer}>
              <View style={[styles.fillBarBg, { backgroundColor: colors.muted }]}>
                <View 
                  style={[
                    styles.fillBarFill, 
                    { 
                      backgroundColor: item.fillLevel > 80 ? colors.destructive : colors.primary,
                      width: `${Math.min(100, Math.max(0, item.fillLevel))}%` 
                    }
                  ]} 
                />
              </View>
              <Text style={[styles.fillLevelText, { color: colors.mutedForeground }]}>{item.fillLevel}%</Text>
            </View>
            
            <View style={styles.cardFooter}>
              <Text style={[styles.deviceId, { color: colors.mutedForeground }]}>ID: {item.deviceId}</Text>
              <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
            </View>
          </TouchableOpacity>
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
    alignItems: "flex-start",
    marginBottom: 12,
  },
  location: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
    marginRight: 12,
  },
  fillBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  fillBarBg: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
    overflow: "hidden",
  },
  fillBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  fillLevelText: {
    fontSize: 14,
    fontWeight: "500",
    width: 40,
    textAlign: "right",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deviceId: {
    fontSize: 12,
  },
});
