import type { ClientModule } from 'claude-code'

type Props = { isBusy: boolean }
type State = { isHover: boolean }

// The button beside the message box: a click posts to the hooks module.
const PromptMasterButton: ClientModule<Props, State> = (props, surface) => {
  const { Box, Text } = surface.elements
  if (surface.state === undefined) {
    surface.setState({ isHover: false })
    // Tell the hooks module this button really is on screen.
    surface.post({ kind: 'shown' })
    surface.onPointer(ev => {
      if (ev.type === 'enter') surface.setState({ isHover: true })
      if (ev.type === 'leave') surface.setState({ isHover: false })
      if (ev.type === 'up') surface.post({ kind: 'click' })
    })
  }
  const isHover = surface.state?.isHover ?? false

  return (
    <Box>
      <Text color={isHover ? 'claude' : undefined} bold={isHover} dimColor={props.isBusy}>
        {props.isBusy ? '✦ …' : '✦ Prompt Master'}
      </Text>
    </Box>
  )
}

export default PromptMasterButton
