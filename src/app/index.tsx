import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
  Alert,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "react-native-vector-icons/Ionicons";

type Screen = "login" | "home" | "add" | "profile";

type Expense = {
  id: number;
  valor: number;
  categoria: string;
  descricao?: string;
};

const STORAGE_KEYS = {
  GASTOS: "@finanzo_gastos",
  NOME: "@finanzo_nome",
};

const CATEGORIAS = ["Alimentação", "Transporte", "Lazer", "Saúde", "Educação", "Outros"];

export default function Index() {
  const [screen, setScreen] = useState<Screen>("login");

  // Login
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  // Gastos
  const [gastos, setGastos] = useState<Expense[]>([]);
  const [novoValor, setNovoValor] = useState("");
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("");
  const [novaDesc, setNovaDesc] = useState("");

  // Perfil
  const [nome, setNome] = useState("Usuário Finanzo");

  // Carregar dados
  useEffect(() => {
    (async () => {
      try {
        const g = await AsyncStorage.getItem(STORAGE_KEYS.GASTOS);
        const n = await AsyncStorage.getItem(STORAGE_KEYS.NOME);
        if (g) setGastos(JSON.parse(g));
        if (n) setNome(n);
      } catch (e) {
        console.log("Erro ao carregar dados:", e);
      }
    })();
  }, []);

  // Salvar gastos
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.GASTOS, JSON.stringify(gastos)).catch((e) =>
      console.log("Erro salvando gastos:", e)
    );
  }, [gastos]);

  // Salvar nome
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.NOME, nome).catch((e) =>
      console.log("Erro salvando nome:", e)
    );
  }, [nome]);

  // Helpers
  const formatMoney = (v: number) => v.toFixed(2).replace(".", ",");

  const removeGasto = (id: number) => {
    Alert.alert("Remover", "Deseja remover este gasto?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Remover", style: "destructive", onPress: () => setGastos((prev) => prev.filter((p) => p.id !== id)) },
    ]);
  };

  const confirmarSair = () => {
    Alert.alert("Sair", "Deseja realmente sair da conta?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", style: "destructive", onPress: () => setScreen("login") },
    ]);
  };

  // LOGIN
  if (screen === "login") {
    return (
      <View style={styles.loginContainer}>
        <Ionicons name="wallet-outline" size={64} color="#2ecc71" style={{ marginBottom: 12 }} />
        <Text style={styles.loginTitle}>Finanzo</Text>
        <Text style={styles.loginSubtitle}>
          Organize suas finanças e alcance seus objetivos
        </Text>

        <View style={styles.loginCard}>
          <TextInput
            placeholder="Email"
            placeholderTextColor="#888"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            placeholder="Senha"
            placeholderTextColor="#888"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
            style={styles.input}
          />

          <TouchableOpacity onPress={() => alert("Recuperar senha em breve!")}>
            <Text style={styles.forgot}>Esqueceu a sua senha?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => {
              if (!email || !senha) { alert("Preencha email e senha"); return; }
              setScreen("home");
            }}
          >
            <Text style={styles.loginButtonText}>Entrar</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => alert("Cadastro em breve!")}>
            <Text style={styles.signupText}>Não tem conta? Cadastre-se</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // HOME
  if (screen === "home") {
    const somaCategorias: Record<string, number> = {};
    let total = 0;
    gastos.forEach((g) => { somaCategorias[g.categoria] = (somaCategorias[g.categoria] || 0) + g.valor; total += g.valor; });
    const categories = Object.entries(somaCategorias).map(([categoria, valor]) => ({ categoria, valor, percent: total > 0 ? (valor / total) * 100 : 0 }));

    return (
      <View style={{ flex: 1, backgroundColor: "#fff" }}>
        <FlatList
          data={[{ type: "header" }, { type: "categories", categories }, { type: "list" }]}
          keyExtractor={(_, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          renderItem={({ item }) => {
            if (item.type === "header") {
              return (
                <View style={styles.card}>
                  <Text style={[styles.title, { fontSize: 28 }]}>Resumo</Text>
                  <Text style={{ marginBottom: 6 }}>Olá, {nome}</Text>
                  <Text style={{ color: "#555", fontSize: 16 }}>Gasto total: R$ {formatMoney(total)}</Text>
                </View>
              );
            }

            if (item.type === "categories") {
              return (
                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>Distribuição por categoria</Text>
                  {categories.length === 0 ? <Text style={{ color: "#666" }}>Sem gastos registrados</Text> : categories.map((c, i) => {
                    const colors = ["#2ecc71", "#27ae60", "#16a085", "#1abc9c"];
                    const width = Math.max(6, (Dimensions.get("window").width - 80) * (c.percent / 100));
                    return (
                      <View key={c.categoria} style={{ marginBottom: 10 }}>
                        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
                          <Text style={{ fontWeight: "600" }}>{c.categoria}</Text>
                          <Text style={{ color: "#555" }}>{formatMoney(c.valor)} • {c.percent.toFixed(1)}%</Text>
                        </View>
                        <View style={{ backgroundColor: "#eee", height: 14, borderRadius: 8, overflow: "hidden" }}>
                          <View style={{ width, backgroundColor: colors[i % colors.length], height: 14 }} />
                        </View>
                      </View>
                    );
                  })}
                </View>
              );
            }

            if (item.type === "list") {
              return (
                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>Últimos gastos</Text>
                  {gastos.length === 0 ? <Text style={{ color: "#666" }}>Nenhum gasto</Text> : gastos.sort((a, b) => b.id - a.id).map((g) => (
                    <View key={g.id} style={styles.row}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontWeight: "600" }}>{g.categoria} • R$ {formatMoney(g.valor)}</Text>
                        {g.descricao ? <Text style={{ color: "#555" }}>{g.descricao}</Text> : null}
                      </View>
                      <TouchableOpacity onPress={() => removeGasto(g.id)} style={styles.smallButton}>
                        <Text style={{ color: "#fff" }}>Remover</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              );
            }

            return null;
          }}
        />

        <View style={styles.tabBar}>
          <TouchableOpacity style={styles.tabButton} onPress={() => setScreen("add")}>
            <Ionicons name="add-circle-outline" size={28} color="#27ae60" />
            <Text style={styles.tabText}>Adicionar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabButton} onPress={() => setScreen("profile")}>
            <Ionicons name="person-outline" size={28} color="#27ae60" />
            <Text style={styles.tabText}>Perfil</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabButton} onPress={confirmarSair}>
            <Ionicons name="log-out-outline" size={28} color="#c0392b" />
            <Text style={[styles.tabText, { color: "#c0392b" }]}>Sair</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ADD GASTO
  if (screen === "add") {
    const salvar = () => {
      const valorNum = parseFloat(novoValor.replace(",", "."));
      if (!valorNum || !categoriaSelecionada) { alert("Preencha valor e selecione a categoria!"); return; }
      setGastos([...gastos, { id: Date.now(), valor: valorNum, categoria: categoriaSelecionada, descricao: novaDesc }]);
      setNovoValor(""); setCategoriaSelecionada(""); setNovaDesc(""); setScreen("home");
    };

    return (
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={() => setScreen("home")}>
          <Ionicons name="arrow-back-outline" size={28} color="#27ae60" />
        </TouchableOpacity>
        <Ionicons name="wallet-outline" size={64} color="#2ecc71" style={{ marginBottom: 12, alignSelf: "center" }} />
        <Text style={styles.title}>Adicionar Gasto</Text>
        <Text style={{ color: "#555", marginBottom: 16, textAlign: "center" }}>
          Registre seus gastos e tenha controle total das suas finanças
        </Text>

        <TextInput
          placeholder="R$ 0,00"
          placeholderTextColor="#888"
          value={novoValor}
          onChangeText={(text) => {
            let clean = text.replace(/[^\d]/g, "");
            let formatted = (parseInt(clean || "0") / 100).toFixed(2).replace(".", ",");
            setNovoValor(formatted === "0,00" ? "" : formatted);
          }}
          keyboardType="numeric"
          style={styles.input}
        />

        <Text style={[styles.sectionTitle, { marginTop: 12, textAlign: "center" }]}>Categoria</Text>
        <View style={[styles.categoryContainer, { justifyContent: "center" }]}>
          {CATEGORIAS.map((cat) => (
            <TouchableOpacity key={cat} style={[styles.categoryButton, categoriaSelecionada === cat && styles.categorySelected]} onPress={() => setCategoriaSelecionada(cat)}>
              <Text style={[styles.categoryText, categoriaSelecionada === cat && { color: "#fff" }]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput placeholder="Descrição (opcional)" placeholderTextColor="#888" value={novaDesc} onChangeText={setNovaDesc} style={styles.input} />

        <TouchableOpacity style={[styles.button, { marginTop: 16 }]} onPress={salvar}><Text style={styles.buttonText}>Salvar</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.button, { backgroundColor: "gray", marginTop: 8 }]} onPress={() => setScreen("home")}><Text style={styles.buttonText}>Cancelar</Text></TouchableOpacity>
      </ScrollView>
    );
  }

  // PERFIL
  if (screen === "profile") {
    const totalGastos = gastos.reduce((sum, g) => sum + g.valor, 0);
    const categoriasUsadas = [...new Set(gastos.map((g) => g.categoria))].length;

    const salvarPerfil = () => {
      Alert.alert("Perfil", "Alterações salvas com sucesso!");
    };

    return (
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={() => setScreen("home")}>
          <Ionicons name="arrow-back-outline" size={28} color="#27ae60" />
        </TouchableOpacity>
        <Ionicons name="person-circle-outline" size={80} color="#2ecc71" style={{ marginBottom: 12, alignSelf: "center" }} />
        <Text style={styles.title}>Perfil</Text>

        <View style={styles.card}>
          <Text style={{ fontWeight: "600", marginBottom: 6 }}>Nome:</Text>
          <TextInput placeholderTextColor="#888" value={nome} onChangeText={setNome} style={styles.input} />

          <Text style={{ fontWeight: "600", marginTop: 12 }}>Total de Gastos:</Text>
          <Text style={{ marginBottom: 6 }}>R$ {formatMoney(totalGastos)}</Text>

          <Text style={{ fontWeight: "600", marginTop: 12 }}>Categorias utilizadas:</Text>
          <Text>{categoriasUsadas}</Text>

          <TouchableOpacity style={[styles.button, { marginTop: 16 }]} onPress={salvarPerfil}><Text style={styles.buttonText}>Salvar Alterações</Text></TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  loginContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff", padding: 20 },
  loginTitle: { fontSize: 36, fontWeight: "700", color: "#2ecc71", marginBottom: 6 },
  loginSubtitle: { fontSize: 16, color: "#555", textAlign: "center", marginBottom: 24 },
  loginCard: { width: "100%", backgroundColor: "#f9f9f9", borderRadius: 16, padding: 20, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  loginButton: { backgroundColor: "#27ae60", padding: 14, borderRadius: 12, alignItems: "center", marginTop: 10 },
  loginButtonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  signupText: { color: "#27ae60", fontWeight: "600", textAlign: "center", marginTop: 12 },
  forgot: { alignSelf: "flex-end", color: "#27ae60", marginBottom: 10 },

  container: { flexGrow: 1, padding: 20, paddingBottom: 40, backgroundColor: "#fff" },
  card: { backgroundColor: "#fff", padding: 16, borderRadius: 16, marginBottom: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  title: { fontSize: 24, fontWeight: "700", color: "#2ecc71", marginBottom: 8, alignSelf: "center" },
  sectionTitle: { fontSize: 18, fontWeight: "600", marginBottom: 12 },

  input: { backgroundColor: "#f1f1f1", borderRadius: 12, padding: 12, marginBottom: 12, fontSize: 16 },
  button: { backgroundColor: "#27ae60", padding: 16, borderRadius: 12, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },

  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  smallButton: { backgroundColor: "#e74c3c", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 },

  tabBar: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: "#eee", paddingVertical: 8, justifyContent: "space-around" },
  tabButton: { alignItems: "center" },
  tabText: { fontSize: 12, color: "#27ae60", marginTop: 2 },

  categoryContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12, justifyContent: "center" },
  categoryButton: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, backgroundColor: "#f1f1f1", margin: 4 },
  categorySelected: { backgroundColor: "#27ae60" },
  categoryText: { fontSize: 14, fontWeight: "600", color: "#555" },

  backButton: { marginBottom: 16 },
});
