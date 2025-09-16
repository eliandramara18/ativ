import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ANOTACOES_KEY = "anotacoes_do_app";

export default function AnoteAqui() {
  const [anotacao, setAnotacao] = useState("");
  const [listaAnotacoes, setListaAnotacoes] = useState([]);
  const [editandoId, setEditandoId] = useState(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    carregarAnotacoes();
  }, []);

  const salvarAnotacao = async () => {
    if (!anotacao.trim()) return;

    try {
      let novasAnotacoes = [...listaAnotacoes];

      if (editandoId !== null) {
        novasAnotacoes = novasAnotacoes.map((item) =>
          item.id === editandoId ? { ...item, texto: anotacao } : item
        );
        setEditandoId(null);
      } else {
        const novaAnotacao = {
          id: Date.now().toString(),
          texto: anotacao,
          data: new Date().toLocaleDateString(),
        };
        novasAnotacoes.push(novaAnotacao);
      }

      await AsyncStorage.setItem(ANOTACOES_KEY, JSON.stringify(novasAnotacoes));
      setListaAnotacoes(novasAnotacoes);
      setAnotacao("");
      setStatus("Anotação salva.");
    } catch (e) {
      console.error(e);
    }
  };

  const carregarAnotacoes = async () => {
    try {
      const data = await AsyncStorage.getItem(ANOTACOES_KEY);
      if (data) {
        setListaAnotacoes(JSON.parse(data));
        setStatus("Anotações carregadas.");
      } else {
        setListaAnotacoes([]);
        setStatus("Nenhuma anotação encontrada.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const excluirAnotacao = async (id) => {
    try {
      const novasAnotacoes = listaAnotacoes.filter((item) => item.id !== id);
      await AsyncStorage.setItem(ANOTACOES_KEY, JSON.stringify(novasAnotacoes));
      setListaAnotacoes(novasAnotacoes);
      setStatus("Anotação excluída.");
    } catch (e) {
      console.error(e);
    }
  };

  const editarAnotacao = (item) => {
    setAnotacao(item.texto);
    setEditandoId(item.id);
  };

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemData}>{item.data}</Text>
        <Text>{item.texto}</Text>
      </View>
      <View style={styles.acoes}>
        <TouchableOpacity
          style={styles.botaoEditar}
          onPress={() => editarAnotacao(item)}
        >
          <Text style={styles.botaoTexto}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.botaoExcluir}
          onPress={() => excluirAnotacao(item.id)}
        >
          <Text style={styles.botaoTexto}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Meu App de Anotações</Text>
      <Text style={styles.contador}>Total de anotações: {listaAnotacoes.length}</Text>

      <TextInput
        style={styles.input}
        placeholder="Escreva aqui..."
        value={anotacao}
        onChangeText={setAnotacao}
        multiline
      />

      <View style={styles.botoesLinha}>
        <TouchableOpacity style={styles.botaoPrincipal} onPress={salvarAnotacao}>
          <Text style={styles.botaoTexto}>
            {editandoId !== null ? "Salvar Alteração" : "Salvar Anotação"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botaoPrincipal} onPress={carregarAnotacoes}>
          <Text style={styles.botaoTexto}>Recarregar</Text>
        </TouchableOpacity>
      </View>

      {status ? <Text style={styles.status}>{status}</Text> : null}

      <Text style={styles.subtitulo}>Anotações Salvas:</Text>
      <FlatList
        data={listaAnotacoes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        style={styles.lista}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 50,
    backgroundColor: "#ffeef8",
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#d63384",
    textAlign: "center",
    marginBottom: 10,
  },
  contador: {
    textAlign: "center",
    color: "#aa336a",
    marginBottom: 15,
  },
  input: {
    backgroundColor: "#fff0f5",
    borderColor: "#f3c1d9",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 60,
    marginBottom: 10,
    color: "#444",
  },
  botoesLinha: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  botaoPrincipal: {
    flex: 1,
    backgroundColor: "#ec6cb9",
    padding: 12,
    marginHorizontal: 5,
    borderRadius: 8,
    alignItems: "center",
  },
  botaoTexto: {
    color: "#fff",
    fontWeight: "bold",
  },
  status: {
    textAlign: "center",
    fontStyle: "italic",
    marginBottom: 10,
    color: "#aa336a",
  },
  subtitulo: {
    fontSize: 18,
    fontWeight: "600",
    marginVertical: 10,
    color: "#c71585",
  },
  lista: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 4,
  },
  item: {
    flexDirection: "row",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#fce4ec",
    alignItems: "center",
  },
  itemData: {
    fontSize: 12,
    color: "#b03060",
    marginBottom: 4,
  },
  acoes: {
    flexDirection: "row",
    marginLeft: 10,
  },
  botaoEditar: {
    backgroundColor: "#d891ef",
    padding: 8,
    borderRadius: 6,
    marginRight: 5,
  },
  botaoExcluir: {
    backgroundColor: "#ff85a2",
    padding: 8,
    borderRadius: 6,
  },
});
