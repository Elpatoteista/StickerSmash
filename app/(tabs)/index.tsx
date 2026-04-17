// Acá está la pantalla principal de la app, donde juntamos todo lo que fuimos haciendo
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { useEffect, useRef, useState } from 'react';
import { ImageSourcePropType, View, StyleSheet, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { captureRef } from 'react-native-view-shot';
import domtoimage from 'dom-to-image';

// Acá importamos todos los componentes que fuimos creando en la carpeta components
import Button from '@/components/Button';
import ImageViewer from '@/components/ImageViewer';
import IconButton from '@/components/IconButton';
import CircleButton from '@/components/CircleButton';
import EmojiPicker from '@/components/EmojiPicker';
import EmojiList from '@/components/EmojiList';
import EmojiSticker from '@/components/EmojiSticker';

// Esta es la imagen que se muestra al principio, antes de que el usuario elija una
const PlaceholderImage = require('@/assets/images/background-image.png');

export default function Index() {
  // Acá definimos los estados que usamos para controlar que pasa en la app
  const [selectedImage, setSelectedImage] = useState<string | undefined>(undefined);
  const [showAppOptions, setShowAppOptions] = useState<boolean>(false);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [pickedEmoji, setPickedEmoji] = useState<ImageSourcePropType | undefined>(undefined);
  const [permissionResponse, requestPermission] = ImagePicker.useMediaLibraryPermissions();
  const imageRef = useRef<View>(null);

  // Acá aprendimos a pedir permisos para acceder a la galería del celular
  useEffect(() => {
    if (!permissionResponse?.granted) {
      requestPermission();
    }
  }, []);

  // Acá hicimos la función para abrir la galería y elegir una foto
  // Usamos expo-image-picker que nos permite abrir la galería del dispositivo
  const pickImageAsync = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
      setShowAppOptions(true);
    } else {
      alert('You did not select any image.');
    }
  };

  // Acá agregamos la función de resetear, que vuelve a mostrar los botones iniciales
  const onReset = () => {
    setShowAppOptions(false);
  };

  // Con esta función abrimos el modal de los emojis
  const onAddSticker = () => {
    setIsModalVisible(true);
  };

  // Y con esta lo cerramos
  const onModalClose = () => {
    setIsModalVisible(false);
  };

  // Acá implementamos el guardado de la imagen, aprendimos que hay que hacerlo diferente
  // dependiendo si estamos en celular o en web
  const onSaveImageAsync = async () => {
    if (Platform.OS !== 'web') {
      // En celular usamos captureRef para capturar lo que se ve en pantalla y lo guardamos en la galería
      try {
        const localUri = await captureRef(imageRef, {
          height: 440,
          quality: 1,
        });

        await MediaLibrary.saveToLibraryAsync(localUri);
        if (localUri) {
          alert('Saved!');
        }
      } catch (e) {
        console.log(e);
      }
    } else {
      // En web usamos dom-to-image para convertir lo que se ve a una imagen y descargarla
      try {
        const dataUrl = await domtoimage.toJpeg(imageRef.current, {
          quality: 0.95,
          width: 320,
          height: 440,
        });

        let link = document.createElement('a');
        link.download = 'sticker-smash.jpeg';
        link.href = dataUrl;
        link.click();
      } catch (e) {
        console.log(e);
      }
    }
  };

  return (
    // Acá envolvimos todo con GestureHandlerRootView para que funcionen los gestos de arrastrar y el doble tap
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.imageContainer}>
        {/* Este View con ref es el que capturamos cuando el usuario quiere guardar la imagen */}
        <View ref={imageRef} collapsable={false}>
          <ImageViewer imgSource={PlaceholderImage} selectedImage={selectedImage} />
          {/* Acá mostramos el sticker solo si el usuario ya eligió uno */}
          {pickedEmoji && <EmojiSticker imageSize={40} stickerSource={pickedEmoji} />}
        </View>
      </View>
      {/* Acá usamos un condicional para decidir qué botones mostrar */}
      {showAppOptions ? (
        // Si ya eligió foto, mostramos los tres botones: Reset, el + para stickers y Save
        <View style={styles.optionsContainer}>
          <View style={styles.optionsRow}>
            <IconButton icon="refresh" label="Reset" onPress={onReset} />
            <CircleButton onPress={onAddSticker} />
            <IconButton icon="save-alt" label="Save" onPress={onSaveImageAsync} />
          </View>
        </View>
      ) : (
        // Si todavía no eligió, mostramos los botones de elegir foto o usar la que está
        <View style={styles.footerContainer}>
          <Button theme="primary" label="Choose a photo" onPress={pickImageAsync} />
          <Button label="Use this photo" onPress={() => setShowAppOptions(true)} />
        </View>
      )}
      {/* Acá agregamos el modal con la lista de emojis */}
      <EmojiPicker isVisible={isModalVisible} onClose={onModalClose}>
        <EmojiList onSelect={setPickedEmoji} onCloseModal={onModalClose} />
      </EmojiPicker>
    </GestureHandlerRootView>
  );
}

// Acá definimos los estilos de la pantalla, le pusimos fondo oscuro #25292e
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#25292e',
    alignItems: 'center',
  },
  imageContainer: {
    flex: 1,
  },
  footerContainer: {
    flex: 1 / 3,
    alignItems: 'center',
  },
  optionsContainer: {
    position: 'absolute',
    bottom: 80,
  },
  optionsRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});
