import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SymbolView } from 'expo-symbols';

import { AnimatedPressable } from '@/components/AnimatedPressable';

type SelectFieldProps = {
  label: string;
  placeholder: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
};

export function SelectField({
  label,
  placeholder,
  value,
  options,
  onChange,
}: SelectFieldProps) {
  const [isOpen, setIsOpen] = useState(false);

  function selectOption(option: string) {
    onChange(option);
    setIsOpen(false);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <AnimatedPressable
        style={styles.selectButton}
        onPress={() => setIsOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value || placeholder}`}>
        <Text style={[styles.value, !value && styles.placeholder]} numberOfLines={1}>
          {value || placeholder}
        </Text>
        <SymbolView
          name={{ ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }}
          size={18}
          tintColor="#ad83a7"
        />
      </AnimatedPressable>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setIsOpen(false)}>
          <Pressable style={styles.optionsPanel} onPress={(event) => event.stopPropagation()}>
            <Text style={styles.modalTitle}>{label}</Text>
            <ScrollView>
              {options.map((option) => (
                <AnimatedPressable
                  key={option}
                  style={styles.option}
                  onPress={() => selectOption(option)}>
                  <Text style={[styles.optionText, value === option && styles.selectedOption]}>
                    {option}
                  </Text>
                </AnimatedPressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minWidth: 0, gap: 5 },
  label: { color: '#844e7a', fontSize: 14 },
  selectButton: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#e4d9e3',
    borderRadius: 12,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  value: { color: '#844e7a', flex: 1, fontSize: 14 },
  placeholder: { color: '#a77c9f' },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(24, 12, 22, 0.35)',
  },
  optionsPanel: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    maxHeight: '70%',
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  modalTitle: { color: '#63335b', fontSize: 17, fontWeight: '700', padding: 10 },
  option: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 12 },
  optionText: { color: '#57314f', fontSize: 16 },
  selectedOption: { color: '#9c5891', fontWeight: '700' },
});
