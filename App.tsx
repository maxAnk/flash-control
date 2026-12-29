import React, { useEffect, useState } from 'react';
import { NativeModules, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

const { TorchModule } = NativeModules;

export default function App() {
  const [maxLevel, setMaxLevel] = useState(0);
  const [level, setLevel] = useState(0);

  useEffect(() => {
    TorchModule.getMaxLevel().then(setMaxLevel).catch(() => setMaxLevel(0));
    return () => {
      TorchModule.setLevel(0).catch(() => { });
    };
  }, []);

  const apply = async (l: number) => {
    try {
      await TorchModule.setLevel(l);
      setLevel(l);
    } catch { }
  };

  const presets =
    maxLevel > 1
      ? [
        { label: 'Low', value: 1 },
        { label: 'Medium', value: Math.ceil(maxLevel / 2) },
        { label: 'High', value: maxLevel },
      ].filter((p, i, a) => a.findIndex(x => x.value === p.value) === i)
      : [];

  return (
    <SafeAreaView style={s.container}>
      <Text style={s.title}>Flash Control</Text>

      {maxLevel === 0 && <Text style={s.note}>No flashlight found on this device.</Text>}

      <Pressable
        style={[s.power, level > 0 && s.powerOn]}
        onPress={() => apply(level > 0 ? 0 : maxLevel > 1 ? maxLevel : 1)}>
        <Text style={s.powerText}>{level > 0 ? 'OFF' : 'ON'}</Text>
      </Pressable>

      {maxLevel > 1 ? (
        <View style={s.row}>
          {presets.map(p => (
            <Pressable
              key={p.label}
              style={[s.btn, level === p.value && s.btnActive]}
              onPress={() => apply(p.value)}>
              <Text style={s.btnText}>{p.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : (
        maxLevel === 1 && (
          <Text style={s.note}>This phone supports only on/off, not brightness levels.</Text>
        )
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#fff', fontSize: 28, marginBottom: 40 },
  power: { width: 160, height: 160, borderRadius: 80, backgroundColor: '#333', alignItems: 'center', justifyContent: 'center' },
  powerOn: { backgroundColor: '#f5c518' },
  powerText: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  row: { flexDirection: 'row', marginTop: 40 },
  btn: { paddingVertical: 12, paddingHorizontal: 22, marginHorizontal: 8, borderRadius: 10, backgroundColor: '#333' },
  btnActive: { backgroundColor: '#f5c518' },
  btnText: { color: '#fff', fontSize: 18 },
  note: { color: '#aaa', marginTop: 24, textAlign: 'center', paddingHorizontal: 30 },
});