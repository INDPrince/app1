import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import { StatusBar } from 'expo-status-bar';
import { useStore } from '../store/useStore';

export default function BanksScreen() {
  const router = useRouter();
  const { banks, loading, fetchBanks, deleteBank } = useStore();

  useEffect(() => {
    fetchBanks();
  }, []);

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Delete Bank',
      `Are you sure you want to delete ${name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteBank(id);
              Alert.alert('Success', 'Bank deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete bank');
            }
          },
        },
      ]
    );
  };

  const renderBank = ({ item }: any) => (
    <TouchableOpacity style={styles.bankCard} activeOpacity={0.7}>
      <View style={styles.bankHeader}>
        <View style={styles.bankIconContainer}>
          <LinearGradient
            colors={['#4facfe', '#00f2fe']}
            style={styles.bankIcon}
          >
            <Ionicons name="business" size={28} color="white" />
          </LinearGradient>
        </View>
        <View style={styles.bankInfo}>
          <Text style={styles.bankName}>{item.name}</Text>
          <Text style={styles.bankDetail}>{item.branch} - {item.branchCode}</Text>
          <Text style={styles.bankDetail}>BC: {item.bcName}</Text>
        </View>
      </View>
      <View style={styles.bankDetails}>
        <View style={styles.bankDetailRow}>
          <Text style={styles.bankDetailLabel}>IFSC:</Text>
          <Text style={styles.bankDetailValue}>{item.ifscCode}</Text>
        </View>
        {item.bcCode && (
          <View style={styles.bankDetailRow}>
            <Text style={styles.bankDetailLabel}>BC Code:</Text>
            <Text style={styles.bankDetailValue}>{item.bcCode}</Text>
          </View>
        )}
        <View style={styles.bankDetailRow}>
          <Text style={styles.bankDetailLabel}>A/C Length:</Text>
          <Text style={styles.bankDetailValue}>{item.accountNumberLength} digits</Text>
        </View>
      </View>
      <View style={styles.bankActions}>
        <TouchableOpacity
          style={styles.bankActionBtn}
          onPress={(e) => {
            e.stopPropagation();
            handleDelete(item._id, item.name);
          }}
        >
          <Ionicons name="trash-outline" size={20} color="#f5576c" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#4facfe', '#00f2fe']}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Banks</Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push('/add-bank')}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {loading && banks.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4facfe" />
            <Text style={styles.loadingText}>Loading banks...</Text>
          </View>
        ) : banks.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="business-outline" size={80} color="#ddd" />
            <Text style={styles.emptyTitle}>No Banks Found</Text>
            <Text style={styles.emptyText}>Add your first bank to get started</Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => router.push('/add-bank')}
            >
              <LinearGradient
                colors={['#4facfe', '#00f2fe']}
                style={styles.emptyBtnGradient}
              >
                <Ionicons name="add" size={20} color="white" />
                <Text style={styles.emptyBtnText}>Add Bank</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          <FlashList
            data={banks}
            renderItem={renderBank}
            estimatedItemSize={200}
            keyExtractor={(item: any) => item._id}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  headerGradient: {
    paddingTop: 50,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  bankCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  bankHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  bankIconContainer: {
    marginRight: 12,
  },
  bankIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bankInfo: {
    flex: 1,
  },
  bankName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  bankDetail: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  bankDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
    marginBottom: 12,
  },
  bankDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  bankDetailLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  bankDetailValue: {
    fontSize: 13,
    color: '#666',
  },
  bankActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  bankActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyBtn: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  emptyBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    gap: 8,
  },
  emptyBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: 'white',
  },
});