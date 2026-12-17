import { ScrollView } from 'react-native-gesture-handler'
import { StyleSheet } from 'react-native-unistyles'
import { useTranslations } from 'use-intl'

import { Text } from '~/components/common/text'
import { AboutCard } from '~/components/settings/about'

export default function Screen() {
  const t = useTranslations('screen.about')

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {([1, 2, 3, 4, 5, 6, 7] as const).map((index) => (
        <Text key={index}>{t(`copy.${index}`)}</Text>
      ))}

      <AboutCard logoStyle={styles.logo} style={styles.about} />
    </ScrollView>
  )
}

const styles = StyleSheet.create((theme) => ({
  about: {
    flexDirection: 'row',
    gap: theme.space[4],
    justifyContent: 'center',
    marginTop: theme.space[2],
  },
  content: {
    gap: theme.space[2],
    padding: theme.space[4],
  },
  logo: {
    height: theme.space[7],
    width: theme.space[7],
  },
}))
