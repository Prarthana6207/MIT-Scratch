import React from "react";
import { StyleSheet, View, SafeAreaView, StatusBar } from "react-native";
import { Provider } from "react-redux";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { store } from "./src/store";
import MainScreen from "./src/screens/MainScreen/MainScreen";

export default function App() {
  return (
    <Provider store={store}>
      <GestureHandlerRootView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <StatusBar barStyle="light-content" backgroundColor="#4D97FF" />
          <MainScreen />
        </SafeAreaView>
      </GestureHandlerRootView>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#4D97FF",
  },
  safeArea: {
    flex: 1,
    backgroundColor: "#4D97FF",
  },
});
