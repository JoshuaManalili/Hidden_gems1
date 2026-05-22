import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions, FlatList, Image } from 'react-native';
import { useAppStore } from '../services/store';

const { width, height } = Dimensions.get('window');

interface Slide {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
}

const slides: Slide[] = [
  {
    id: '1',
    title: 'Timeless Comfort,',
    subtitle: 'Curated for You',
    description: 'Discover our meticulous selection of premium handcrafted furniture made to elevate your home sanctuary.',
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: '2',
    title: 'Exquisite Details,',
    subtitle: 'Uncompromising Quality',
    description: 'We prioritize premium materials—French linen, solid white oak, top-grain leather, and Italian velvet.',
    image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: '3',
    title: 'Visualize Furniture,',
    subtitle: 'In Your Space',
    description: 'Seamlessly overlay high-end furniture items onto your room photos using our advanced Image Placement layout tool.',
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=800',
  },
];

export default function OnboardingScreen() {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);
  const flatListRef = useRef<FlatList<Slide>>(null);

  const updateCurrentSlideIndex = (e: any) => {
    const contentOffsetX = e.nativeEvent.contentOffset.x;
    const currentIndex = Math.round(contentOffsetX / width);
    setCurrentSlideIndex(currentIndex);
  };

  const handleNext = () => {
    const nextIndex = currentSlideIndex + 1;
    if (nextIndex < slides.length) {
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setCurrentSlideIndex(nextIndex);
    } else {
      completeOnboarding();
    }
  };

  const handleSkip = () => {
    completeOnboarding();
  };

  const renderSlide = ({ item }: { item: Slide }) => {
    return (
      <View style={styles.slideContainer}>
        <View style={styles.imageWrapper}>
          <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
          <View style={styles.imageOverlay} />
        </View>
        
        <View style={styles.contentContainer}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        onMomentumScrollEnd={updateCurrentSlideIndex}
        showsHorizontalScrollIndicator={false}
        horizontal
        data={slides}
        pagingEnabled
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
      />

      {/* Footer controls */}
      <View style={styles.footer}>
        {/* Indicators */}
        <View style={styles.indicatorContainer}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                currentSlideIndex === index && styles.activeIndicator,
              ]}
            />
          ))}
        </View>

        {/* Action Button */}
        <TouchableOpacity style={styles.actionBtn} activeOpacity={0.8} onPress={handleNext}>
          <Text style={styles.actionBtnText}>
            {currentSlideIndex === slides.length - 1 ? 'GET STARTED' : 'CONTINUE'}
          </Text>
        </TouchableOpacity>

        {/* Skip text */}
        {currentSlideIndex < slides.length - 1 && (
          <TouchableOpacity onPress={handleSkip} style={styles.skipBtn}>
            <Text style={styles.skipText}>SKIP TOUR</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F4',
  },
  slideContainer: {
    width: width,
    height: height,
  },
  imageWrapper: {
    width: width,
    height: height * 0.55,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(28, 25, 23, 0.25)', // Smooth subtle shadow on image
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 40,
    backgroundColor: '#F5F5F4',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -25,
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '300',
    color: '#1C1917',
    textAlign: 'center',
    fontFamily: 'serif',
  },
  subtitle: {
    fontSize: 26,
    fontWeight: '400',
    color: '#C5A880',
    textAlign: 'center',
    fontFamily: 'serif',
    marginTop: 4,
    marginBottom: 16,
  },
  description: {
    fontSize: 14,
    color: '#78716C',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: '90%',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    alignItems: 'center',
    paddingBottom: 40,
    paddingHorizontal: 32,
    backgroundColor: '#F5F5F4',
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
    gap: 8,
  },
  indicator: {
    height: 4,
    width: 12,
    borderRadius: 2,
    backgroundColor: '#E7E5E4',
  },
  activeIndicator: {
    backgroundColor: '#C5A880',
    width: 24,
  },
  actionBtn: {
    height: 52,
    width: '100%',
    backgroundColor: '#C5A880',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#C5A880',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    letterSpacing: 2,
    fontSize: 13,
  },
  skipBtn: {
    marginTop: 16,
    paddingVertical: 4,
  },
  skipText: {
    fontSize: 11,
    color: '#78716C',
    letterSpacing: 1.5,
    fontWeight: '600',
  },
});
