import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useStore } from '../store/useStore';
import { Picker } from '@react-native-picker/picker';

export default function AddCustomerScreen() {
  const router = useRouter();
  const { banks, loading, fetchBanks, createCustomer } = useStore();
  
  const [formData, setFormData] = useState({
    fullName: '',
    fsName: '',
    cifId: '',
    accountNumber: '',
    aadharNumber: '',
    mobile: '',
    bankId: '',
  });
  const [errors, setErrors] = useState<any>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchBanks();
  }, []);

  const formatAadhar = (text: string) => {
    const cleaned = text.replace(/\s/g, '');
    const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned;
    return formatted.substring(0, 14); // 12 digits + 2 spaces
  };

  const formatAccount = (text: string) => {
    const cleaned = text.replace(/\s/g, '');
    const selectedBank = banks.find(b => b._id === formData.bankId);
    if (!selectedBank) return cleaned;

    if (selectedBank.accountNumberLength === 16) {
      const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned;
      return formatted.substring(0, 19); // 16 digits + 3 spaces
    } else if (selectedBank.accountNumberLength === 12) {
      const formatted = cleaned.match(/.{1,3}/g)?.join(' ') || cleaned;
      return formatted.substring(0, 14); // 12 digits + 2 spaces
    }
    return cleaned;
  };

  const formatMobile = (text: string) => {
    const cleaned = text.replace(/\s/g, '');
    return cleaned.substring(0, 10);
  };

  const validateForm = () => {
    const newErrors: any = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.bankId) {
      newErrors.bankId = 'Please select a bank';
    }

    if (!formData.accountNumber.trim()) {
      newErrors.accountNumber = 'Account number is required';
    } else {
      const accountClean = formData.accountNumber.replace(/\s/g, '');
      const selectedBank = banks.find(b => b._id === formData.bankId);
      if (selectedBank && accountClean.length !== selectedBank.accountNumberLength) {
        newErrors.accountNumber = `Account number must be ${selectedBank.accountNumberLength} digits`;
      }
    }

    if (formData.aadharNumber && formData.aadharNumber.replace(/\s/g, '').length !== 12) {
      newErrors.aadharNumber = 'Aadhar must be 12 digits';
    }

    if (formData.mobile && formData.mobile.length !== 10) {
      newErrors.mobile = 'Mobile must be 10 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fix the errors and try again');
      return;
    }

    setSubmitting(true);
    try {
      await createCustomer({
        ...formData,
        accountNumber: formData.accountNumber.replace(/\s/g, ''),
        aadharNumber: formData.aadharNumber.replace(/\s/g, ''),
      });
      Alert.alert('Success', 'Customer added successfully!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to add customer');
    } finally {
      setSubmitting(false);
    }
  };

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
          <Text style={styles.headerTitle}>Add Customer</Text>
          <View style={styles.placeholder} />
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name *</Text>
              <TextInput
                style={[styles.input, errors.fullName && styles.inputError]}
                placeholder="Enter full name"
                value={formData.fullName}
                onChangeText={(text) => setFormData({ ...formData, fullName: text.toUpperCase() })}
                autoCapitalize="characters"
              />
              {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
            </View>

            {/* Father/Husband Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Father/Husband Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter father/husband name"
                value={formData.fsName}
                onChangeText={(text) => setFormData({ ...formData, fsName: text.toUpperCase() })}
                autoCapitalize="characters"
              />
            </View>

            {/* Bank Selection */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bank *</Text>
              <View style={[styles.pickerContainer, errors.bankId && styles.inputError]}>
                <Picker
                  selectedValue={formData.bankId}
                  onValueChange={(value) => setFormData({ ...formData, bankId: value })}
                  style={styles.picker}
                >
                  <Picker.Item label="Select Bank" value="" />
                  {banks.map((bank) => (
                    <Picker.Item key={bank._id} label={bank.name} value={bank._id} />
                  ))}
                </Picker>
              </View>
              {errors.bankId && <Text style={styles.errorText}>{errors.bankId}</Text>}
            </View>

            {/* CIF ID */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>CIF ID</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter CIF ID"
                value={formData.cifId}
                onChangeText={(text) => setFormData({ ...formData, cifId: text.toUpperCase() })}
                autoCapitalize="characters"
              />
            </View>

            {/* Account Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Account Number *</Text>
              <TextInput
                style={[styles.input, errors.accountNumber && styles.inputError]}
                placeholder="Enter account number"
                value={formData.accountNumber}
                onChangeText={(text) => setFormData({ ...formData, accountNumber: formatAccount(text) })}
                keyboardType="numeric"
              />
              {errors.accountNumber && <Text style={styles.errorText}>{errors.accountNumber}</Text>}
            </View>

            {/* Aadhar Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Aadhar Number</Text>
              <TextInput
                style={[styles.input, errors.aadharNumber && styles.inputError]}
                placeholder="XXXX XXXX XXXX"
                value={formData.aadharNumber}
                onChangeText={(text) => setFormData({ ...formData, aadharNumber: formatAadhar(text) })}
                keyboardType="numeric"
              />
              {errors.aadharNumber && <Text style={styles.errorText}>{errors.aadharNumber}</Text>}
            </View>

            {/* Mobile Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Mobile Number</Text>
              <TextInput
                style={[styles.input, errors.mobile && styles.inputError]}
                placeholder="Enter mobile number"
                value={formData.mobile}
                onChangeText={(text) => setFormData({ ...formData, mobile: formatMobile(text) })}
                keyboardType="phone-pad"
              />
              {errors.mobile && <Text style={styles.errorText}>{errors.mobile}</Text>}
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSubmit}
              disabled={submitting}
            >
              <LinearGradient
                colors={['#667eea', '#764ba2']}
                style={styles.submitGradient}
              >
                {submitting ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={24} color="white" />
                    <Text style={styles.submitText}>Add Customer</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  inputError: {
    borderColor: '#f5576c',
  },
  errorText: {
    color: '#f5576c',
    fontSize: 13,
    marginTop: 4,
  },
  pickerContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  submitBtn: {
    marginTop: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  submitText: {
    fontSize: 17,
    fontWeight: '600',
    color: 'white',
  },
});
