import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, Dimensions, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

const SHIP_WIDTH = 60;
const SHIP_HEIGHT = 50;
const SHIP_BOTTOM_OFFSET = 140;
const SHIP_TOP_Y = SCREEN_HEIGHT - SHIP_BOTTOM_OFFSET - SHIP_HEIGHT;

const ASTEROID_SIZE = 40;
const MOVE_STEP = 30;
const FALL_SPEED = 6;
const LOOP_INTERVAL = 30;

const HIGH_SCORE_KEY = 'SPACE_ESCAPE_HIGH_SCORE';

export default function HomeScreen() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [shipX, setShipX] = useState(SCREEN_WIDTH / 2 - SHIP_WIDTH / 2);
  const [asteroidX, setAsteroidX] = useState(getRandomX());
  const [asteroidY, setAsteroidY] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);

  const intervalRef = useRef(null);
  const shipAnim = useRef(new Animated.Value(shipX)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  function getRandomX() {
    return Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE);
  }

  // Load high score on first launch
  useEffect(() => {
    loadHighScore();
  }, []);

  // Gentle pulsing glow on the score card, loops forever
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Animate the ship smoothly instead of jumping instantly
  useEffect(() => {
    Animated.timing(shipAnim, {
      toValue: shipX,
      duration: 150,
      useNativeDriver: false, // 'left' isn't supported by the native driver
    }).start();
  }, [shipX]);

  const loadHighScore = async () => {
    try {
      const storedValue = await AsyncStorage.getItem(HIGH_SCORE_KEY);
      if (storedValue !== null) {
        setHighScore(parseInt(storedValue, 10));
      }
    } catch (error) {
      console.log('Failed to load high score:', error);
    }
  };

  const saveHighScore = async (newHighScore) => {
    try {
      await AsyncStorage.setItem(HIGH_SCORE_KEY, newHighScore.toString());
    } catch (error) {
      console.log('Failed to save high score:', error);
    }
  };

  const handleStartGame = () => {
    setScore(0);
    setShipX(SCREEN_WIDTH / 2 - SHIP_WIDTH / 2);
    setAsteroidX(getRandomX());
    setAsteroidY(0);
    setIsGameOver(false);
    setIsRunning(true);
  };

  const moveLeft = () => {
    setShipX((prevX) => Math.max(prevX - MOVE_STEP, 0));
  };

  const moveRight = () => {
    setShipX((prevX) => Math.min(prevX + MOVE_STEP, SCREEN_WIDTH - SHIP_WIDTH));
  };

  const checkCollision = (aX, aY, sX) => {
    const horizontalOverlap = aX < sX + SHIP_WIDTH && aX + ASTEROID_SIZE > sX;
    const verticalOverlap = aY < SHIP_TOP_Y + SHIP_HEIGHT && aY + ASTEROID_SIZE > SHIP_TOP_Y;
    return horizontalOverlap && verticalOverlap;
  };

  const endGame = (finalScore) => {
    setIsRunning(false);
    setIsGameOver(true);

    if (finalScore > highScore) {
      setHighScore(finalScore);
      saveHighScore(finalScore);
    }
  };

  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setAsteroidY((prevY) => {
        const nextY = prevY + FALL_SPEED;

        if (checkCollision(asteroidX, nextY, shipX)) {
          endGame(score);
          return prevY;
        }

        if (nextY > SCREEN_HEIGHT) {
          setAsteroidX(getRandomX());
          setScore((prevScore) => prevScore + 1);
          return 0;
        }

        return nextY;
      });
    }, LOOP_INTERVAL);

    return () => clearInterval(intervalRef.current);
  }, [isRunning, asteroidX, shipX, score]);

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });

  return (
    <LinearGradient colors={['#0B0F2B', '#1A1440', '#0B0F2B']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <Text style={styles.title}>Space Escape Runner</Text>

          <View style={styles.scoreRow}>
            <Animated.View style={[styles.scoreCard, { opacity: glowOpacity }]}>
              <Text style={styles.scoreLabel}>Current Score</Text>
              <Text style={styles.scoreValue}>{score}</Text>
            </Animated.View>

            <View style={styles.scoreCard}>
              <Text style={styles.scoreLabel}>High Score</Text>
              <Text style={styles.scoreValueGold}>{highScore}</Text>
            </View>
          </View>

          {!isRunning && (
            <TouchableOpacity style={styles.startButton} onPress={handleStartGame} activeOpacity={0.8}>
              <Text style={styles.startButtonText}>
                {isGameOver ? 'Restart Game' : 'Start Game'}
              </Text>
            </TouchableOpacity>
          )}

          {isGameOver && (
            <View style={styles.gameOverBox}>
              <Text style={styles.gameOverText}>Game Over</Text>
              <Text style={styles.finalScoreText}>Final Score: {score}</Text>
            </View>
          )}
        </View>

        {/* Asteroid */}
        {isRunning && (
          <View style={[styles.asteroid, { left: asteroidX, top: asteroidY }]}>
            <View style={styles.craterOne} />
            <View style={styles.craterTwo} />
          </View>
        )}

        {/* Spaceship */}
        <Animated.View style={[styles.spaceship, { left: shipAnim }]}>
          <View style={styles.thruster} />
          <View style={styles.cockpitOuter}>
            <View style={styles.cockpitInner} />
          </View>
          <View style={styles.wingLeft} />
          <View style={styles.wingRight} />
        </Animated.View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity style={styles.controlButton} onPress={moveLeft} activeOpacity={0.7}>
            <Text style={styles.controlButtonText}>◀</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.controlButton} onPress={moveRight} activeOpacity={0.7}>
            <Text style={styles.controlButtonText}>▶</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 40,
    textAlign: 'center',
    letterSpacing: 1,
    textShadowColor: '#5DE1FF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  scoreRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 48,
  },
  scoreCard: {
    backgroundColor: 'rgba(27, 31, 59, 0.8)',
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2E3358',
  },
  scoreLabel: {
    fontSize: 13,
    color: '#9BA3C7',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  scoreValue: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#5DE1FF',
  },
  scoreValueGold: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFD25D',
  },
  startButton: {
    backgroundColor: '#5DE1FF',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 30,
    shadowColor: '#5DE1FF',
    shadowOpacity: 0.6,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0B0F2B',
  },
  gameOverBox: {
    marginTop: 24,
    alignItems: 'center',
  },
  gameOverText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF6B6B',
    marginBottom: 8,
  },
  finalScoreText: {
    fontSize: 18,
    color: '#FFFFFF',
  },

  // --- Asteroid ---
  asteroid: {
    position: 'absolute',
    width: 40,
    height: 40,
    backgroundColor: '#8B6F52',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#5C4832',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 4,
    shadowOffset: { width: 2, height: 2 },
  },
  craterOne: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#6B5236',
    top: 6,
    left: 8,
  },
  craterTwo: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#6B5236',
    bottom: 8,
    right: 6,
  },

  // --- Spaceship ---
  spaceship: {
    position: 'absolute',
    bottom: 140,
    width: 60,
    height: 55,
    alignItems: 'center',
  },
  cockpitOuter: {
    width: 24,
    height: 34,
    backgroundColor: '#E8F9FF',
    borderRadius: 12,
    position: 'absolute',
    top: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#B8E9F7',
  },
  cockpitInner: {
    width: 12,
    height: 16,
    backgroundColor: '#5DE1FF',
    borderRadius: 8,
  },
  wingLeft: {
    width: 26,
    height: 15,
    backgroundColor: '#FF6B6B',
    position: 'absolute',
    bottom: 8,
    left: -2,
    borderRadius: 5,
    transform: [{ rotate: '-25deg' }],
  },
  wingRight: {
    width: 26,
    height: 15,
    backgroundColor: '#FF6B6B',
    position: 'absolute',
    bottom: 8,
    right: -2,
    borderRadius: 5,
    transform: [{ rotate: '25deg' }],
  },
  thruster: {
    width: 10,
    height: 14,
    backgroundColor: '#FFD25D',
    position: 'absolute',
    bottom: -6,
    borderRadius: 5,
  },

  // --- Controls ---
  controls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
  },
  controlButton: {
    backgroundColor: 'rgba(27, 31, 59, 0.85)',
    borderWidth: 1,
    borderColor: '#2E3358',
    borderRadius: 40,
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlButtonText: {
    color: '#5DE1FF',
    fontSize: 28,
    fontWeight: '700',
  },
});