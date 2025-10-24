import React, { useState } from 'react';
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

export default function AddBankScreen() {
  const router = useRouter();
  const { loading, createBank } = useStore();
  
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    branch: '',
    branchCode: '',
    bcName: '',
    bcCode: '',
    ifscCode: '',
    accountNumberLength: '16',
    cifIdLength: '10',
    balanceEnquiry: '',
  });
  const [errors, setErrors] = useState<any>({});
  const [submitting, setSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors: any = {};

    if (!formData.name.trim()) newErrors.name = 'Bank name is required';
    if (!formData.code.trim()) newErrors.code = 'Bank code is required';
    if (!formData.branch.trim()) newErrors.branch = 'Branch name is required';
    if (!formData.branchCode.trim()) newErrors.branchCode = 'Branch code is required';
    if (!formData.bcName.trim()) newErrors.bcName = 'BC name is required';
    if (!formData.ifscCode.trim()) newErrors.ifscCode = 'IFSC code is required';
    if (!formData.accountNumberLength) newErrors.accountNumberLength = 'Account length is required';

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
      await createBank({
        name: formData.name.toUpperCase(),
        code: formData.code.toUpperCase(),
        branch: formData.branch.toUpperCase(),
        branchCode: formData.branchCode.toUpperCase(),
        bcName: formData.bcName.toUpperCase(),
        bcCode: formData.bcCode.toUpperCase(),
        ifscCode: formData.ifscCode.toUpperCase(),
        accountNumberLength: parseInt(formData.accountNumberLength),
        cifIdLength: formData.cifIdLength ? parseInt(formData.cifIdLength) : undefined,
        additionalInfo: {
          balanceEnquiry: formData.balanceEnquiry,
        },
      });
      Alert.alert('Success', 'Bank added successfully!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add bank');
    } finally {
      setSubmitting(false);
    }
  };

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
          <Text style={styles.headerTitle}>Add Bank</Text>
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
            {/* Bank Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bank Name *</Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="Enter bank name"
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text.toUpperCase() })}
                autoCapitalize="characters"
              />
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>

            {/* Bank Code */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bank Code *</Text>
              <TextInput
                style={[styles.input, errors.code && styles.inputError]}
                placeholder="Enter bank code"
                value={formData.code}
                onChangeText={(text) => setFormData({ ...formData, code: text.toUpperCase() })}
                autoCapitalize="characters"
              />
              {errors.code && <Text style={styles.errorText}>{errors.code}</Text>}
            </View>

            {/* Branch Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Branch Name *</Text>
              <TextInput
                style={[styles.input, errors.branch && styles.inputError]}
                placeholder="Enter branch name"
                value={formData.branch}
                onChangeText={(text) => setFormData({ ...formData, branch: text.toUpperCase() })}
                autoCapitalize="characters"
              />
              {errors.branch && <Text style={styles.errorText}>{errors.branch}</Text>}
            </View>

            {/* Branch Code */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Branch Code *</Text>
              <TextInput
                style={[styles.input, errors.branchCode && styles.inputError]}
                placeholder="Enter branch code"
                value={formData.branchCode}
                onChangeText={(text) => setFormData({ ...formData, branchCode: text.toUpperCase() })}
                autoCapitalize="characters"
              />
              {errors.branchCode && <Text style={styles.errorText}>{errors.branchCode}</Text>}
            </View>

            {/* BC Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>BC Name *</Text>
              <TextInput
                style={[styles.input, errors.bcName && styles.inputError]}
                placeholder="Enter BC name"
                value={formData.bcName}
                onChangeText={(text) => setFormData({ ...formData, bcName: text.toUpperCase() })}
                autoCapitalize="characters"
              />
              {errors.bcName && <Text style={styles.errorText}>{errors.bcName}</Text>}
            </View>

            {/* BC Code */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>BC Code</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter BC code (optional)"
                value={formData.bcCode}
                onChangeText={(text) => setFormData({ ...formData, bcCode: text.toUpperCase() })}
                autoCapitalize="characters"
              />
            </View>

            {/* IFSC Code */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>IFSC Code *</Text>
              <TextInput
                style={[styles.input, errors.ifscCode && styles.inputError]}
                placeholder="Enter IFSC code"
                value={formData.ifscCode}
                onChangeText={(text) => setFormData({ ...formData, ifscCode: text.toUpperCase() })}
                autoCapitalize="characters"
              />
              {errors.ifscCode && <Text style={styles.errorText}>{errors.ifscCode}</Text>}
            </View>

            {/* Account Number Length */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Account Number Length *</Text>
              <TextInput
                style={[styles.input, errors.accountNumberLength && styles.inputError]}
                placeholder="Enter account number length"
                value={formData.accountNumberLength}
                onChangeText={(text) => setFormData({ ...formData, accountNumberLength: text })}
                keyboardType="numeric"
              />
              {errors.accountNumberLength && <Text style={styles.errorText}>{errors.accountNumberLength}</Text>}
            </View>

            {/* CIF ID Length */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>CIF ID Length</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter CIF ID length (optional)"
                value={formData.cifIdLength}
                onChangeText={(text) => setFormData({ ...formData, cifIdLength: text })}
                keyboardType="numeric"
              />
            </View>

            {/* Balance Enquiry Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Balance Enquiry Number</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter balance enquiry number (optional)"
                value={formData.balanceEnquiry}
                onChangeText={(text) => setFormData({ ...formData, balanceEnquiry: text })}
                keyboardType="phone-pad"
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSubmit}
              disabled={submitting}
            >
              <LinearGradient
                colors={['#4facfe', '#00f2fe']}
                style={styles.submitGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                {submitting ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={24} color="white" />
                    <Text style={styles.submitText}>Add Bank</Text>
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
