import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "app";

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isCompact = width < 380;

  const handleLogin = () => {
    if (!username.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập tên đăng nhập");
      return;
    }
    if (!password.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập mật khẩu");
      return;
    }

    if (username.trim() === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      router.replace("/(tabs)");
    } else if (username.trim() === "admin" && password === "123456") {
      router.replace("/(tabs)");
    } else {
      Alert.alert("Đăng nhập thất bại", "Sai tên đăng nhập hoặc mật khẩu!");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.background}>
        <View style={styles.content}>
          {/* Logo Section */}
          <View style={styles.logoSection}>
            <View style={styles.logoContainer}>
              <Ionicons
                name="cube-outline"
                size={isCompact ? 26 : 30}
                color="#2aa9f7"
              />
            </View>
            <Text style={styles.appName}>Hệ Thống</Text>
            <Text style={styles.appSubName}>Quản Lý Sản Phẩm</Text>
          </View>

          {/* Login Form */}
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Đăng nhập</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Tên đăng nhập</Text>
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === "username" && styles.inputWrapperFocused,
                ]}
              >
                <Text style={styles.inputIcon}>⊙</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nhập tên đăng nhập..."
                  placeholderTextColor="#888"
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  autoCorrect={false}
                  onFocus={() => setFocusedField("username")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Mật khẩu</Text>
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === "password" && styles.inputWrapperFocused,
                ]}
              >
                <Text style={styles.inputIcon}>◈</Text>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Nhập mật khẩu..."
                  placeholderTextColor="#888"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Text style={styles.eyeIcon}>{showPassword ? "◉" : "◎"}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
              <Text style={styles.loginBtnText}>Đăng Nhập</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <Text style={styles.footer}>
            {" "}
            Copyright © 2026 Hệ Thống Quản Lý Sản Phẩm. All rights reserved.
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
    backgroundColor: "#F5F7FA", // Nền sáng hoàn toàn
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  // Logo
  logoSection: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 3,
  },
  logoIcon: {
    fontSize: 40,
  },
  appName: {
    fontSize: 32,
    fontWeight: "800",
    color: "#1C1C1E",
    letterSpacing: 0.5,
  },
  appSubName: {
    fontSize: 20,
    fontWeight: "500",
    color: "#007AFF",
    marginTop: -2,
  },
  // Form
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 4,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1C1C1E",
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#8E8E93",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7F8FA",
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#EBEBF0",
  },
  inputWrapperFocused: {
    borderColor: "#007AFF",
    backgroundColor: "#FFFFFF",
  },
  inputIcon: {
    fontSize: 16,
    color: "#888",
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 52,
    fontSize: 15,
    color: "#1C1C1E",
  },
  eyeBtn: {
    padding: 6,
  },
  eyeIcon: {
    fontSize: 18,
    color: "#A0A0A0",
  },
  loginBtn: {
    marginTop: 10,
    backgroundColor: "#007AFF",
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  loginBtnText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  // Footer
  footer: {
    textAlign: "center",
    color: "#8E8E93",
    fontSize: 13,
    marginTop: 40,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
});
