import React, { useState } from "react";
import { StyleSheet, Text, View, ScrollView, Alert as RNAlert } from "react-native";

import { useColors } from "@/hooks/useColors";
import { useDriverContext } from "@/contexts/DriverContext";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";

import { useListDrivers, useGetDriver, useUpdateDriver } from "@workspace/api-client-react";

export default function ProfileScreen() {
  const colors = useColors();
  const { driverId, setDriverId } = useDriverContext();

  const { data: drivers, isLoading: driversLoading } = useListDrivers();
  const { data: driver, isLoading: driverLoading, refetch } = useGetDriver(driverId || 0, {
    query: { enabled: !!driverId },
  });

  const updateDriverMutation = useUpdateDriver();

  if (driversLoading) return <LoadingSpinner message="Loading drivers..." />;
  
  if (!driverId) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <EmptyState
            icon="users"
            title="Select Profile"
            description="Choose your driver profile to get started."
          />
          <View style={styles.driverList}>
            {drivers?.map(d => (
              <Button 
                key={d.id} 
                title={d.name} 
                variant="outline" 
                style={{ marginBottom: 12 }}
                onPress={() => setDriverId(d.id)}
              />
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }

  if (driverLoading) return <LoadingSpinner message="Loading profile..." />;

  if (!driver) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState icon="user-x" title="Profile not found" description="The selected driver profile could not be loaded." />
        <Button title="Change Profile" onPress={() => setDriverId(null)} style={{ margin: 24 }} />
      </View>
    );
  }

  const handleGoActive = () => {
    RNAlert.alert(
      "Go Active",
      "Are you sure you want to start your route? This will mark you as active in the system.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Go Active", 
          style: "default",
          onPress: () => {
            updateDriverMutation.mutate(
              { id: driverId, data: { status: "on_route" } },
              {
                onSuccess: () => {
                  refetch();
                }
              }
            );
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.profileHeader, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={[styles.avatarText, { color: colors.primaryForeground }]}>
            {driver.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={[styles.name, { color: colors.cardForeground }]}>{driver.name}</Text>
        <Text style={[styles.status, { color: driver.status === 'on_route' ? colors.primary : colors.mutedForeground }]}>
          {driver.status.replace("_", " ").toUpperCase()}
        </Text>
      </View>

      <View style={[styles.infoSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <InfoRow label="Email" value={driver.email} colors={colors} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <InfoRow label="Phone" value={driver.phone} colors={colors} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <InfoRow label="License" value={driver.licenseNumber} colors={colors} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <InfoRow label="Truck ID" value={driver.truckId?.toString() || "None assigned"} colors={colors} />
      </View>

      {driver.status !== "on_route" && (
        <Button 
          title={updateDriverMutation.isPending ? "Updating..." : "Go Active"} 
          onPress={handleGoActive}
          disabled={updateDriverMutation.isPending}
          style={{ marginBottom: 16 }}
        />
      )}

      <Button 
        title="Change Profile" 
        variant="outline"
        onPress={() => setDriverId(null)}
      />
    </ScrollView>
  );
}

function InfoRow({ label, value, colors }: { label: string, value: string, colors: any }) {
  return (
    <View style={styles.infoRow}>
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors.cardForeground }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  driverList: {
    paddingHorizontal: 24,
  },
  profileHeader: {
    alignItems: "center",
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "700",
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  status: {
    fontSize: 14,
    fontWeight: "600",
  },
  infoSection: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 32,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  infoLabel: {
    fontSize: 15,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    width: "100%",
  },
});
