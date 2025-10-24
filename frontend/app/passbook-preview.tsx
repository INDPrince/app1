import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import axios from 'axios';
import Constants from 'expo-constants';

const { width } = Dimensions.get('window');
const API_URL = Constants.expoConfig?.extra?.backendUrl || process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8001';

export default function PassbookPreviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [customer, setCustomer] = useState<any>(null);
  const [bank, setBank] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [printing, setPrinting] = useState(false);
  const passbookRef = useRef<View>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const customerRes = await axios.get(`${API_URL}/api/customers/${params.id}`);
      setCustomer(customerRes.data);
      
      const bankRes = await axios.get(`${API_URL}/api/banks/${customerRes.data.bankId}`);
      setBank(bankRes.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const formatAadhar = (num: string) => {
    if (!num) return '';
    return num.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
  };

  const formatAccount = (num: string) => {
    if (!num) return '';
    if (num.length === 16) {
      return num.replace(/(\d{4})(\d{4})(\d{4})(\d{4})/, '$1 $2 $3 $4');
    } else if (num.length === 12) {
      return num.replace(/(\d{3})(\d{3})(\d{3})(\d{3})/, '$1 $2 $3 $4');
    }
    return num;
  };

  const generateHTML = () => {
    if (!customer || !bank) return '';

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; background: white; padding: 20px; }
          .passbook { 
            width: 100%; 
            max-width: 800px; 
            margin: 0 auto;
            border: 2px solid #000;
            padding: 30px;
            background: white;
          }
          .header { text-align: center; margin-bottom: 30px; }
          .header h1 { font-size: 28px; color: #333; margin-bottom: 10px; }
          .branch-info { text-align: center; margin-bottom: 30px; font-size: 14px; color: #666; }
          .customer-details { margin-bottom: 30px; }
          .detail-row { 
            display: flex; 
            padding: 12px 0; 
            border-bottom: 1px solid #eee;
          }
          .detail-label { 
            font-weight: bold; 
            width: 200px; 
            color: #333;
          }
          .detail-value { 
            flex: 1; 
            color: #666;
            text-transform: uppercase;
          }
          .footer { 
            margin-top: 40px; 
            padding-top: 20px; 
            border-top: 2px solid #000;
            text-align: center;
          }
          .bc-info { margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="passbook">
          <div class="header">
            <h1>${bank.name}</h1>
          </div>
          <div class="branch-info">
            <strong>BRANCH:</strong> ${bank.branch} (${bank.branchCode})
            ${bank.bcCode ? ` | <strong>BC CODE:</strong> ${bank.bcCode}` : ''}
          </div>
          <div class="customer-details">
            <div class="detail-row">
              <div class="detail-label">NAME</div>
              <div class="detail-value">${customer.fullName || ''}</div>
            </div>
            ${customer.fsName ? `
            <div class="detail-row">
              <div class="detail-label">FATHER/HUSBAND</div>
              <div class="detail-value">${customer.fsName}</div>
            </div>
            ` : ''}
            <div class="detail-row">
              <div class="detail-label">ACCOUNT NUMBER</div>
              <div class="detail-value">${formatAccount(customer.accountNumber)}</div>
            </div>
            <div class="detail-row">
              <div class="detail-label">IFSC CODE</div>
              <div class="detail-value">${bank.ifscCode}</div>
            </div>
            ${customer.cifId ? `
            <div class="detail-row">
              <div class="detail-label">CIF ID</div>
              <div class="detail-value">${customer.cifId}</div>
            </div>
            ` : ''}
            ${customer.aadharNumber ? `
            <div class="detail-row">
              <div class="detail-label">AADHAAR NUMBER</div>
              <div class="detail-value">${formatAadhar(customer.aadharNumber)}</div>
            </div>
            ` : ''}
            ${customer.mobile ? `
            <div class="detail-row">
              <div class="detail-label">MOBILE NUMBER</div>
              <div class="detail-value">${customer.mobile}</div>
            </div>
            ` : ''}
          </div>
          <div class="footer">
            <div class="bc-info">
              <strong>BC NAME:</strong> ${bank.bcName}
            </div>
            ${bank.additionalInfo?.balanceEnquiry ? `
            <p style="margin-top: 10px; font-size: 12px;">
              Balance enquiry via missed call: ${bank.additionalInfo.balanceEnquiry}
            </p>
            ` : ''}
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const handlePrint = async () => {
    setPrinting(true);
    try {
      const html = generateHTML();
      await Print.printAsync({ html });
    } catch (error) {
      Alert.alert('Error', 'Failed to print passbook');
    } finally {
      setPrinting(false);
    }
  };

  const handleSave = async () => {
    setPrinting(true);
    try {
      const html = generateHTML();
      const { uri } = await Print.printToFileAsync({ html });
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Save Passbook',
        });
      } else {
        Alert.alert('Success', 'Passbook saved successfully');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save passbook');
    } finally {
      setPrinting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Loading passbook...</Text>
      </View>
    );
  }

  if (!customer || !bank) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={80} color="#f5576c" />
        <Text style={styles.errorText}>Failed to load passbook data</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Passbook Preview</Text>
          <View style={styles.placeholder} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.passbookContainer} ref={passbookRef}>
          <View style={styles.passbook}>
            {/* Header */}
            <View style={styles.passbookHeader}>
              <Text style={styles.bankName}>{bank.name}</Text>
            </View>

            {/* Branch Info */}
            <View style={styles.branchInfo}>
              <Text style={styles.branchText}>
                BRANCH: {bank.branch} ({bank.branchCode})
                {bank.bcCode ? ` | BC CODE: ${bank.bcCode}` : ''}
              </Text>
            </View>

            {/* Customer Details */}
            <View style={styles.detailsContainer}>
              <DetailRow label="NAME" value={customer.fullName} />
              {customer.fsName && <DetailRow label="FATHER/HUSBAND" value={customer.fsName} />}
              <DetailRow label="ACCOUNT NUMBER" value={formatAccount(customer.accountNumber)} />
              <DetailRow label="IFSC CODE" value={bank.ifscCode} />
              {customer.cifId && <DetailRow label="CIF ID" value={customer.cifId} />}
              {customer.aadharNumber && (
                <DetailRow label="AADHAAR NUMBER" value={formatAadhar(customer.aadharNumber)} />
              )}
              {customer.mobile && <DetailRow label="MOBILE NUMBER" value={customer.mobile} />}
            </View>

            {/* Footer */}
            <View style={styles.passbookFooter}>
              <Text style={styles.bcName}>BC NAME: {bank.bcName}</Text>
              {bank.additionalInfo?.balanceEnquiry && (
                <Text style={styles.balanceInfo}>
                  Balance enquiry via missed call: {bank.additionalInfo.balanceEnquiry}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handlePrint}
            disabled={printing}
          >
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={styles.actionGradient}
            >
              {printing ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Ionicons name="print" size={24} color="white" />
                  <Text style={styles.actionText}>Print Passbook</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleSave}
            disabled={printing}
          >
            <LinearGradient
              colors={['#f093fb', '#f5576c']}
              style={styles.actionGradient}
            >
              {printing ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Ionicons name="save" size={24} color="white" />
                  <Text style={styles.actionText}>Save as PDF</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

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
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  passbookContainer: {
    padding: 20,
  },
  passbook: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    borderWidth: 2,
    borderColor: '#333',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  passbookHeader: {
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#333',
  },
  bankName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  branchInfo: {
    alignItems: 'center',
    marginBottom: 24,
  },
  branchText: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
  },
  detailsContainer: {
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    width: 140,
  },
  detailValue: {
    flex: 1,
    fontSize: 13,
    color: '#666',
    textTransform: 'uppercase',
  },
  passbookFooter: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 2,
    borderTopColor: '#333',
    alignItems: 'center',
  },
  bcName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  balanceInfo: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  actionsContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  actionButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  actionText: {
    fontSize: 17,
    fontWeight: '600',
    color: 'white',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: 18,
    color: '#333',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
});