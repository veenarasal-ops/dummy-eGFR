import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';

// ---------------------------------------------------------------------------
// eGFR calculation — CKD-EPI 2021 Creatinine Equation (race-free)
// Same equation used by the NKF GFR calculator.
// ---------------------------------------------------------------------------
function calculateEGFR(creatinineMgDl, age, isFemale) {
  const kappa = isFemale ? 0.7 : 0.9;
  const alpha = isFemale ? -0.241 : -0.302;
  const scrOverKappa = creatinineMgDl / kappa;
  const minTerm = Math.pow(Math.min(scrOverKappa, 1), alpha);
  const maxTerm = Math.pow(Math.max(scrOverKappa, 1), -1.2);
  const ageTerm = Math.pow(0.9938, age);
  let egfr = 142 * minTerm * maxTerm * ageTerm;
  if (isFemale) egfr *= 1.012;
  return egfr;
}

function getStage(egfr) {
  if (egfr >= 90) return { stage: 'G1', label: 'Normal or high', color: '#2E7D32' };
  if (egfr >= 60) return { stage: 'G2', label: 'Mildly decreased', color: '#66BB6A' };
  if (egfr >= 45) return { stage: 'G3a', label: 'Mildly to moderately decreased', color: '#F9A825' };
  if (egfr >= 30) return { stage: 'G3b', label: 'Moderately to severely decreased', color: '#EF6C00' };
  if (egfr >= 15) return { stage: 'G4', label: 'Severely decreased', color: '#D84315' };
  return { stage: 'G5', label: 'Kidney failure', color: '#B71C1C' };
}

export default function App() {
  const [creatinine, setCreatinine] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState(null); // 'male' | 'female'
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleCalculate = () => {
    Keyboard.dismiss();
    setError('');
    setResult(null);

    const scr = parseFloat(creatinine);
    const ageNum = parseInt(age, 10);

    if (!creatinine || isNaN(scr) || scr <= 0) {
      setError('Enter a valid serum creatinine value (mg/dL).');
      return;
    }
    if (!age || isNaN(ageNum) || ageNum <= 0 || ageNum > 120) {
      setError('Enter a valid age (1–120).');
      return;
    }
    if (!gender) {
      setError('Select a gender.');
      return;
    }

    const egfr = calculateEGFR(scr, ageNum, gender === 'female');
    const stageInfo = getStage(egfr);
    setResult({ value: egfr.toFixed(1), ...stageInfo });
  };

  const handleReset = () => {
    setCreatinine('');
    setAge('');
    setGender(null);
    setResult(null);
    setError('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.title}>eGFR Calculator</Text>
            <Text style={styles.subtitle}>
              CKD-EPI 2021 Creatinine Equation (race-free)
            </Text>

            {/* Serum Creatinine */}
            <View style={styles.field}>
              <Text style={styles.label}>Serum Creatinine (mg/dL)</Text>
              <TextInput
                style={styles.input}
                keyboardType="decimal-pad"
                placeholder="e.g. 1.0"
                placeholderTextColor="#9AA5B1"
                value={creatinine}
                onChangeText={setCreatinine}
              />
            </View>

            {/* Age */}
            <View style={styles.field}>
              <Text style={styles.label}>Age (years)</Text>
              <TextInput
                style={styles.input}
                keyboardType="number-pad"
                placeholder="e.g. 45"
                placeholderTextColor="#9AA5B1"
                value={age}
                onChangeText={setAge}
              />
            </View>

            {/* Gender */}
            <View style={styles.field}>
              <Text style={styles.label}>Gender</Text>
              <View style={styles.genderRow}>
                <TouchableOpacity
                  style={[
                    styles.genderButton,
                    gender === 'male' && styles.genderButtonActive,
                  ]}
                  onPress={() => setGender('male')}
                >
                  <Text
                    style={[
                      styles.genderButtonText,
                      gender === 'male' && styles.genderButtonTextActive,
                    ]}
                  >
                    Male
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.genderButton,
                    gender === 'female' && styles.genderButtonActive,
                  ]}
                  onPress={() => setGender('female')}
                >
                  <Text
                    style={[
                      styles.genderButtonText,
                      gender === 'female' && styles.genderButtonTextActive,
                    ]}
                  >
                    Female
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity style={styles.calcButton} onPress={handleCalculate}>
              <Text style={styles.calcButtonText}>Calculate eGFR</Text>
            </TouchableOpacity>

            {result && (
              <View style={[styles.resultCard, { borderColor: result.color }]}>
                <Text style={styles.resultValue}>{result.value}</Text>
                <Text style={styles.resultUnit}>mL/min/1.73m²</Text>
                <View style={[styles.stageBadge, { backgroundColor: result.color }]}>
                  <Text style={styles.stageBadgeText}>
                    Stage {result.stage} — {result.label}
                  </Text>
                </View>
              </View>
            )}

            {(creatinine || age || gender || result) && (
              <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
                <Text style={styles.resetButtonText}>Reset</Text>
              </TouchableOpacity>
            )}

            <Text style={styles.disclaimer}>
              For informational purposes only. Not a substitute for professional
              medical advice, diagnosis, or treatment. Always consult a qualified
              healthcare provider.
            </Text>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  container: {
    padding: 24,
    paddingBottom: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A2332',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#5C6B7A',
    marginTop: 4,
    marginBottom: 28,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#33414F',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1A2332',
    borderWidth: 1,
    borderColor: '#E1E6EB',
  },
  genderRow: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E6EB',
    alignItems: 'center',
  },
  genderButtonActive: {
    backgroundColor: '#2C6BED',
    borderColor: '#2C6BED',
  },
  genderButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#33414F',
  },
  genderButtonTextActive: {
    color: '#FFFFFF',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 13,
    marginBottom: 12,
  },
  calcButton: {
    backgroundColor: '#2C6BED',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#2C6BED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  calcButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  resultCard: {
    marginTop: 28,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 2,
    padding: 24,
    alignItems: 'center',
  },
  resultValue: {
    fontSize: 44,
    fontWeight: '800',
    color: '#1A2332',
  },
  resultUnit: {
    fontSize: 13,
    color: '#5C6B7A',
    marginTop: 2,
    marginBottom: 16,
  },
  stageBadge: {
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  stageBadgeText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  resetButton: {
    marginTop: 16,
    alignItems: 'center',
    paddingVertical: 10,
  },
  resetButtonText: {
    color: '#5C6B7A',
    fontSize: 14,
    fontWeight: '600',
  },
  disclaimer: {
    marginTop: 32,
    fontSize: 11,
    color: '#9AA5B1',
    textAlign: 'center',
    lineHeight: 16,
  },
});
