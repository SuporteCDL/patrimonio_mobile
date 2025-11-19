import img from "@/assets/images/top.png";
import { Image, Text, View } from "react-native";

export default function Header() {
  return (
    <View style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: 200, width: '100%' }}>
      <Image 
        source={img} 
        style={{ width: "60%",  resizeMode: "contain",  }}
      />
      <Text style={{color: '#c3c3c3'}}>CONTROLE PATRIMONIAL</Text>
    </View>
  )
}