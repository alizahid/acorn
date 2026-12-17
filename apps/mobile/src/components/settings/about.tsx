import { type ImageStyle } from 'expo-image'
import { type StyleProp, View, type ViewStyle } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'
import { useTranslations } from 'use-intl'

import { Logo } from '~/components/common/logo'
import { useLink } from '~/hooks/link'

import { Button } from '../common/button'
import { Icon } from '../common/icon'

type Props = {
  logoStyle?: StyleProp<ImageStyle>
  style?: StyleProp<ViewStyle>
}

export function AboutCard({ logoStyle, style }: Props) {
  const t = useTranslations('screen.settings.about')

  const { handleLink } = useLink()

  const links = [
    {
      href: 'https://acorn.blue',
      icon: (
        <Icon
          name="compass-fill"
          uniProps={(theme) => ({
            color: theme.colors.accent.contrast,
          })}
        />
      ),
      label: t('links.web'),
    },
    {
      href: 'https://discord.gg/sWzw5GU5RV',
      icon: (
        <Icon
          name="discord-logo-fill"
          uniProps={(theme) => ({
            color: theme.colors.accent.contrast,
          })}
        />
      ),
      label: t('links.discord'),
    },
  ]

  return (
    <View style={[styles.main, style]}>
      <Logo style={logoStyle} />

      <View style={styles.footer}>
        {links.map((link) => (
          <Button
            key={link.href}
            label={link.label}
            left={link.icon}
            onPress={() => {
              handleLink(link.href)
            }}
            style={styles.link}
          />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create((theme) => ({
  content: {
    alignItems: 'center',
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.space[4],
    justifyContent: 'center',
  },
  link: {
    backgroundColor: theme.colors.accent.accent,
    borderCurve: 'continuous',
    borderRadius: theme.space[8],
  },
  main: {
    alignItems: 'center',
    gap: theme.space[6],
    paddingHorizontal: theme.space[4],
  },
  title: {
    color: theme.colors.accent.accent,
  },
}))
