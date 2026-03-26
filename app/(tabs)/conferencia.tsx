import { Text, View } from '@/components/Themed';
import { api } from '@/lib/api';
import { ZeroLeft } from '@/lib/functions';
import { IConferencia } from '@/lib/interfaces';
import { Picker } from '@react-native-picker/picker';
import { BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect, useState } from 'react';
import { Alert, Button, StyleSheet, Switch, TextInput, TouchableOpacity } from 'react-native';

type TAtivo = {
  id: number
  idconferenciaitem: number
  codlocalidade: number
  codigo: string
  status: string
  motivo_baixa: string
  descricao: string
  aquisicao: string
  valor_aquisicao: number
  valor_atual: number
  depreciacao: number
  codsubgrupo: number
  codcentrocusto: number
  codmarca: number
  localidade: string
  centrocusto: string
  grupo: string
  subgrupo: string
  marca: string
  responsavel: string
}

export default function TabTwoScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [msg, setMsg] = useState("")
  const [conferencias, setConferencias] = useState<IConferencia[]>([])
  const [selected, setSelected] = useState()
  const [achei, setAchei] = useState(false); 
  const [ativo, setAtivo] = useState<TAtivo>({} as TAtivo)
  const [localidade, setLocalidade] = useState("");
  const [centroCusto, setCentroCusto] = useState("");
  const [status, setStatus] = useState("");
  const [subGrupo, setSubGrupo] = useState("");
  const [marca, setMarca] = useState("");
  const [encontrado, setEncontrado] = useState(false)
  const [scanned, setScanned] = useState(false);
  const [codigo, setCodigo] = useState("");

  async function listConferencias() {
    try {
    const { data } = await api.get('conferencia')
    if (data) {
      setConferencias(data)
    }
    } catch(error) {
      console.log(error)
    }
  }

  useEffect(()=>{
    listConferencias()
  },[])

  if (!permission) {
    return <View />;
  }

  // Se ainda não pediu permissão
  if (!permission.granted) {
    return (
      <View style={{ display:'flex', flex:1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 8 }}>
        <Text style={{ marginBottom: 10 }}>
          O app precisa da sua permissão para acessar a câmera.
        </Text>
        <Button title="Conceder acesso" onPress={requestPermission} />
      </View>
    );
  }

  const pesquisaAtivo = async (codigoAtivo: string) => {
    try {
      const response = await api.get(`ativos/buscaativo/${selected}/${codigoAtivo}`)
      if (response.data[0]) {
        setAtivo(response.data[0])
        setEncontrado(Boolean(response.data[0]?.encontrado))
        setAchei(response.data[0]?.encontrado)
        setLocalidade(String(response.data[0]?.codlocalidade))
        setCentroCusto(String(response.data[0]?.codcentrocusto))
        setStatus(String(response.data[0]?.status))
        setSubGrupo(String(response.data[0]?.codsubgrupo))
        setMarca(String(response.data[0]?.codmarca))
        setMsg('')
        setCodigo('')
      } else {
        setMsg(`Codigo ( ${codigo} ) não encontrado`)
      }
    } catch (err) {
      console.log('Erro: ', err)
    }
  }

  const handleScann = ({ data }: BarcodeScanningResult) => {
    if (scanned) return;

    setScanned(true);
    setCodigo(ZeroLeft(data,6))
    pesquisaAtivo(ZeroLeft(data,6))

    setTimeout(() => {
      setScanned(false)
    }, 1000);
  }

  const handleSearch = () => {
    pesquisaAtivo(ZeroLeft(codigo,6))
    setCodigo('')
  }

  async function updateAtivo() {
    const dadosConferenciaItem = {
      id: ativo.idconferenciaitem,
      conferencia_id: Number(selected), 
      patrimonio_id: ativo.id,
      encontrado: achei,
      observacao: '',
      data_verificacao: new Date().toISOString().split('T')[0]
    }
    try {
      await api.put('conferenciaitem', dadosConferenciaItem)
      Alert.alert('Ativo atualizado com sucesso.')
    } catch (error) {
      Alert.alert(`Ocorreu um erro ao tentar atualizar: ${error}`)
    }
  }

  return (
    <View style={style.container}>
      <View>
        <Text style={style.label}>Conferência:</Text>
        <Picker
          style={style.select}
          selectedValue={selected}
          onValueChange={(itemValue) => setSelected(itemValue)}
        >
          <Picker.Item label="Selecione..." value={null} />
          {conferencias.map((item) => (
            <Picker.Item
              key={item.id}
              label={item.descricao}
              value={item.id}
            />
          ))}
        </Picker>
      </View>

      <Text style={style.label}>Ler código:</Text>
      <CameraView
        style={style.camera}
        autofocus="on"
        zoom={0}
        onBarcodeScanned={scanned ? undefined : handleScann}
        barcodeScannerSettings={{
          barcodeTypes: [
            "ean13", "ean8", "code128", "qr"            
          ],
        }}
      />

      <Text style={{ marginVertical: 16}}>Código:</Text>
      <View style={style.groupSearch}>
        <TextInput 
          style={style.input}
          placeholderTextColor='#d1d1d1'
          keyboardType='numeric'
          placeholder='000000'
          value={codigo}
          onChangeText={setCodigo}
        />
        <TouchableOpacity style={style.btnSearch}
          onPress={handleSearch}
        >
          <Text style={{color: '#000', fontWeight: '600', fontSize: 16}}>Pesquisar</Text>
        </TouchableOpacity>
      </View>

      {msg !== '' ? 
        <Text style={{color: '#a30000'}}>{ msg }</Text>  
        :
        <View>
          <View style={ style.item }>
            <Text style={ style.textItem }>Código:</Text>
            <Text style={ style.textItem }>{ativo.codigo}</Text>
          </View>
          
          <View style={ style.item }>
            <Text style={ style.textItem }>Descrição:</Text>
            <Text style={ style.textItem }>{ativo.descricao}</Text>
          </View>
          
          <View style={ style.item }>
            <Text style={ style.textItem }>Centro de custo:</Text>
            <Text style={ style.textItem }>{ativo.centrocusto}</Text>
          </View>
          
          <View style={ style.item }>
            <Text style={ style.textItem }>Sub-Grupo:</Text>
            <Text style={ style.textItem }>{ativo.subgrupo}</Text>
          </View>
          
          <View style={ style.item }>
            <Text style={ style.textItem }>Marca:</Text>
            <Text style={ style.textItem }>{ativo.marca}</Text>
          </View>
          
          <View style={ style.item }>
            <Text style={ style.textItem }>Status:</Text>
            <Text style={ style.textItem }>{ativo.status}</Text>
          </View>
          
          <View style={ style.item }>
            <Text style={ style.textItem }>Encontrado?</Text>
            <Switch 
              value={achei}
              onValueChange={(valor) => setAchei(valor)}
              thumbColor={achei ? "#fff" : "#f4f3f4"}
              trackColor={{ false: "#767577", true: "#11b8de" }} // opcional
            />
            <Text style={ style.textItem }>{achei ? 'Sim' : 'Não'}</Text>
          </View>

          <TouchableOpacity style={{ width: '100%', height: 50, alignItems: 'center', justifyContent: 'center', backgroundColor: '#919191', borderWidth: 1, borderColor: '#5c5b5b', borderRadius: 8 }}
            onPress={updateAtivo}
          >
            <Text style={{color: '#000', fontWeight: '700', fontSize: 16}}>Atualizar Encontrado</Text>
          </TouchableOpacity>
        </View>
      }
    </View>
  )
}

const style = StyleSheet.create({
  container: {
    flex: 1, 
    padding: 16
  },
  label: {
    marginVertical: 8,
  },
  camera: {
    height: 140, 
    borderWidth:2, 
    borderColor: '#7c7c7c', 
    borderRadius: 8
  },
  groupSearch: {
    flexDirection: 'row', 
    justifyContent: 'flex-start', 
    alignItems: 'center', 
    gap: 12, 
    marginBottom: 16
  },
  select: {
    borderWidth: 1,
    borderColor: '#cdcdcd',
    backgroundColor: '#787878',
    paddingHorizontal: 8,
    color: '#cdcdcd',
  },
  input: {
    paddingHorizontal: 8, 
    height: 50, 
    width: '50%', 
    borderWidth: 1, 
    borderColor: '#7c7c7c', 
    color: '#7c7c7c', 
    fontSize: 18
  },
  btnSearch: {
    width: '45%', 
    height: 50, 
    alignItems: 'center', 
    justifyContent: 'center', 
    backgroundColor: '#919191', 
    borderWidth: 1, 
    borderColor: '#5c5b5b'
  },
  item: {
    flexDirection: 'row', 
    justifyContent: 'flex-start', 
    alignItems: 'center', 
    gap: 12, 
    marginVertical: 4
  },
  textItem: {
    fontSize: 18,
  }
})

