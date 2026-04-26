import React from "react";
import { StyleSheet, Text, View, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";

import { useColors } from "@/hooks/useColors";
import { useDriverContext } from "@/contexts/DriverContext";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

import { useGetBin, useCollectBin, getListBinsQueryKey } from "@workspace/api-client-react";

export default function BinDetailScreen() {
  const { id } = useLocalSearchParams();
  const binId = Number(id);
  const router = useRouter();
  const colors = useColors();
  const { driverId } = useDriverContext();
  const queryClient = useQueryClient();

  const { data: bin, isLoading, isError, refetch } = useGetBin(binId);
  const collectBinMutation = useCollectBin();

  if (isLoading) return <LoadingSpinner message="Loading bin details..." />;
  
  if (isError || !bin) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState icon="alert-circle" title="Bin Not Found" description="Could not load details for this bin." />
        <Button title="Go Back" onPress={() => router.back()} style={{ margin: 24 }} />
      </View>
    );
  }

  const handleCollect = () => {
    if (!driverId) return;
    
    collectBinMutation.mutate(
      { id: binId, data: { driverId } },
      {
        onSuccess: () => {
          // Invalidate list bins query to refresh the list
          queryClient.invalidateQueries({ queryKey: getListBinsQueryKey({ driverId }) });
          router.back();
        }
      }
    );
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
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.headerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.location, { color: colors.cardForeground }]}>{bin.location}</Text>
        <Badge text={bin.status.toUpperCase()} variant={getStatusVariant(bin.status) as any} style={{ alignSelf: "center", marginTop: 8 }} />
      </View>

      <View style={[styles.gaugeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Fill Level</Text>
        
        <View style={styles.gaugeContainer}>
          <View style={[styles.gaugeBg, { backgroundColor: colors.muted }]}>
            <View 
              style={[
                styles.gaugeFill, 
                { 
                  backgroundColor: bin.fillLevel > 80 ? colors.destructive : colors.primary,
                  height: `${Math.min(100, Math.max(0, bin.fillLevel))}%` 
                }
              ]} 
            />
          </View>
          <Text style={[styles.gaugeText, { color: colors.cardForeground }]}>{bin.fillLevel}%</Text>
        </View>
      </View>

      <View style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <DetailRow icon="cpu" label="Device ID" value={bin.deviceId} colors={colors} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <DetailRow icon="clock" label="Last Collected" value={bin.lastCollectedAt ? new Date(bin.lastCollectedAt).toLocaleString() : "Never"} colors={colors} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <DetailRow icon="map-pin" label="Coordinates" value={`${bin.lat.toFixed(4)}, ${bin.lng.toFixed(4)}`} colors={colors} />
      </View>

      <Button 
        title={collectBinMutation.isPending ? "Processing..." : "Mark Collected"} 
        size="lg"
        disabled={collectBinMutation.isPending || !driverId}
        onPress={handleCollect}
        style={styles.collectButton}
      />
    </ScrollView>
  );
}

function DetailRow({ icon, label, value, colors }: { icon: keyof typeof Feather.glyphMap, label: string, value: string, colors: any }) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIconLabel}>
        <Feather name={icon} size={18} color={colors.mutedForeground} style={{ marginRight: 8 }} />
        <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>{label}</Text>
      </View>
      <Text style={[styles.detailValue, { color: colors.cardForeground }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  headerCard: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    marginBottom: 16,
  },
  location: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },
  gaugeCard: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 24,
  },
  gaugeContainer: {
    alignItems: "center",
  },
  gaugeBg: {
    width: 60,
    height: 160,
    borderRadius: 30,
    justifyContent: "flex-end",
    overflow: "hidden",
    marginBottom: 16,
  },
  gaugeFill: {
    width: "100%",
    borderRadius: 30,
  },
  gaugeText: {
    fontSize: 32,
    fontWeight: "700",
  },
  detailsCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  detailIconLabel: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailLabel: {
    fontSize: 15,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    width: "100%",
  },
  collectButton: {
    marginBottom: 32,
  },
});
