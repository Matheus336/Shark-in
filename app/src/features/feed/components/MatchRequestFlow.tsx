import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';

import { AnimatedPressable } from '@/components/AnimatedPressable';

import { matchReasons } from '../data/match-reasons';
import type { MatchReason } from '../types/match-request';

type MatchRequestFlowProps = {
  visible: boolean;
  authorName: string;
  reason: MatchReason | null;
  message: string;
  step: 'reason' | 'message' | 'sent';
  onSelectReason: (reason: MatchReason) => void;
  onMessageChange: (message: string) => void;
  onContinue: () => void;
  onBack: () => void;
  onSend: () => void;
  onClose: () => void;
};

export function MatchRequestFlow({
  visible,
  authorName,
  reason,
  message,
  step,
  onSelectReason,
  onMessageChange,
  onContinue,
  onBack,
  onSend,
  onClose,
}: MatchRequestFlowProps) {
  const { width, height } = useWindowDimensions();
  const compactLayout = width < 360;
  const shortScreen = height < 650;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.sheet, compactLayout && styles.compactSheet]}>
          {step === 'reason' && (
            <>
              <View style={styles.heading}>
                <Text style={styles.title}>Conecte-se com {authorName}</Text>
                <Text style={styles.subtitle}>Por que você quer dar Match?</Text>
              </View>
              <ScrollView
                style={[styles.reasonList, shortScreen && styles.shortReasonList]}
                keyboardShouldPersistTaps="handled">
                {matchReasons.map((option) => {
                  const selected = reason === option;
                  return (
                    <AnimatedPressable
                      key={option}
                      style={[styles.reasonOption, selected && styles.reasonOptionSelected]}
                      onPress={() => onSelectReason(option)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}>
                      <Text style={[styles.reasonText, selected && styles.reasonTextSelected]}>
                        {option}
                      </Text>
                      <Ionicons
                        name={selected ? 'radio-button-on' : 'radio-button-off'}
                        size={21}
                        color={selected ? '#580848' : '#ad9aaa'}
                      />
                    </AnimatedPressable>
                  );
                })}
              </ScrollView>
              <View style={[styles.footer, compactLayout && styles.compactFooter]}>
                <AnimatedPressable style={styles.secondaryButton} onPress={onClose}>
                  <Text style={styles.secondaryButtonText}>Cancelar</Text>
                </AnimatedPressable>
                <AnimatedPressable
                  style={[styles.primaryButton, !reason && styles.disabledButton]}
                  onPress={onContinue}
                  disabled={!reason}>
                  <Text style={styles.primaryButtonText}>Continuar</Text>
                </AnimatedPressable>
              </View>
            </>
          )}

          {step === 'message' && (
            <>
              <View style={styles.heading}>
                <Text style={styles.title}>Apresente seu interesse</Text>
                <Text style={styles.subtitle}>Mensagem opcional para {authorName}</Text>
              </View>
              <View style={styles.selectedReason}>
                <Text style={styles.selectedReasonLabel}>Motivo do Match</Text>
                <Text style={styles.selectedReasonText}>{reason}</Text>
              </View>
              <TextInput
                style={[
                  styles.messageInput,
                  compactLayout && styles.compactMessageInput,
                ]}
                value={message}
                onChangeText={onMessageChange}
                placeholder="Conte um pouco sobre como você pode contribuir..."
                placeholderTextColor="#9b8798"
                multiline
                maxLength={500}
                textAlignVertical="top"
                accessibilityLabel="Mensagem inicial opcional"
              />
              <Text style={styles.characterCount}>{message.length}/500</Text>
              <View style={[styles.footer, compactLayout && styles.compactFooter]}>
                <AnimatedPressable style={styles.secondaryButton} onPress={onBack}>
                  <Text style={styles.secondaryButtonText}>Voltar</Text>
                </AnimatedPressable>
                <AnimatedPressable style={styles.primaryButton} onPress={onSend}>
                  <Text style={styles.primaryButtonText}>Enviar solicitação</Text>
                </AnimatedPressable>
              </View>
            </>
          )}

          {step === 'sent' && (
            <View style={styles.successContent}>
              <Ionicons name="checkmark-circle" size={54} color="#388e3c" />
              <Text style={styles.title}>Solicitação enviada</Text>
              <Text style={styles.successText}>
                Seu pedido para {authorName} foi registrado. O autor poderá aceitar ou recusar; o chat só será liberado se ele aceitar.
              </Text>
              {reason && <Text style={styles.sentReason}>Motivo: {reason}</Text>}
              {message.trim().length > 0 && (
                <Text style={styles.sentMessage}>“{message.trim()}”</Text>
              )}
              <AnimatedPressable style={styles.primaryButton} onPress={onClose}>
                <Text style={styles.primaryButtonText}>Entendi</Text>
              </AnimatedPressable>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(24, 12, 22, 0.45)',
  },
  sheet: {
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    maxHeight: '90%',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 28,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#fff',
  },
  compactSheet: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 20 },
  heading: { gap: 6, marginBottom: 18 },
  title: { color: '#44233f', fontSize: 20, fontWeight: '700' },
  subtitle: { color: '#756373', fontSize: 14 },
  reasonList: { flexGrow: 0, maxHeight: 320 },
  shortReasonList: { maxHeight: 220 },
  reasonOption: {
    minHeight: 52,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#eee6ed',
    borderRadius: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  reasonOptionSelected: { borderColor: '#8e5c85', backgroundColor: '#faf5f9' },
  reasonText: { flex: 1, color: '#443440', fontSize: 14 },
  reasonTextSelected: { color: '#580848', fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, paddingTop: 14 },
  compactFooter: { flexDirection: 'column-reverse' },
  primaryButton: {
    minHeight: 46,
    minWidth: 130,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#580848',
  },
  disabledButton: { opacity: 0.45 },
  primaryButtonText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  secondaryButton: {
    minHeight: 46,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#f5eff4',
  },
  secondaryButtonText: { color: '#63335b', fontSize: 14, fontWeight: '600' },
  selectedReason: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#f8f1f7',
    gap: 4,
  },
  selectedReasonLabel: { color: '#756373', fontSize: 12 },
  selectedReasonText: { color: '#580848', fontWeight: '600' },
  messageInput: {
    minHeight: 130,
    marginTop: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e6dce5',
    borderRadius: 12,
    color: '#352b34',
    fontSize: 15,
  },
  compactMessageInput: { minHeight: 100 },
  characterCount: { alignSelf: 'flex-end', marginTop: 5, color: '#857783', fontSize: 12 },
  successContent: { alignItems: 'center', gap: 14, paddingVertical: 18 },
  successText: { color: '#665968', fontSize: 15, lineHeight: 22, textAlign: 'center' },
  sentReason: {
    alignSelf: 'stretch',
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#f8f1f7',
    color: '#580848',
    fontWeight: '600',
  },
  sentMessage: { alignSelf: 'stretch', color: '#665968', fontSize: 14, fontStyle: 'italic' },
});
