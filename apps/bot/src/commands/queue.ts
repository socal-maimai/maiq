import {
  ApplicationCommandOptionType,
  Command,
  Row,
  type CommandInteraction,
  type CommandOptions,
  type MessagePayload,
} from '@buape/carbon'
import { soleLine } from '@maiq/core/arcades'
import { COUNT_HINT, parseCount } from '@maiq/core/count'
import { PickLineButton } from '@maiq/bot/components/pick-line-button'
import type { BotDeps } from '@maiq/bot/deps'
import {
  arcadeOption,
  closedText,
  describeWrite,
  discordReport,
  replySafely,
  requireUser,
  targetArcade,
} from '@maiq/bot/replies'

const NO_ARCADE = 'Choose an arcade. For example, try `/q count:4p2q arcade:Round1 Lakewood`.'

export class QueueCommand extends Command {
  name = 'q'
  override description = 'Update the queue at an arcade'
  override options: CommandOptions

  constructor(private readonly deps: BotDeps) {
    super()
    this.options = [
      {
        name: 'count',
        description: COUNT_HINT,
        type: ApplicationCommandOptionType.String,
        required: true,
        max_length: 12,
      },
      arcadeOption(deps.statusMessages, {
        description: 'Leave blank to use this channel’s arcade.',
        required: false,
      }),
    ]
  }

  async run(interaction: CommandInteraction): Promise<void> {
    await interaction.defer({ ephemeral: true })
    await replySafely(interaction, this.deps.logger, '/q', () => this.respond(interaction))
  }

  private async respond(interaction: CommandInteraction): Promise<MessagePayload> {
    const parsed = parseCount(interaction.options.getString('count', true))
    if (!parsed.ok) return { content: parsed.reason }
    const arcade = await targetArcade(interaction, this.deps.statusMessages)
    if (!arcade) return { content: NO_ARCADE }
    const closed = closedText(arcade, this.deps.now())
    if (closed) return { content: closed }
    const user = requireUser(interaction)
    const only = soleLine(arcade)
    if (only) {
      const result = await this.deps.queue.submitReport(discordReport(only, parsed.count, user))
      return { content: describeWrite(only, result, 'Updated') }
    }
    return {
      content: `Which line at ${arcade.name}?`,
      components: [
        new Row(arcade.lines.map(line => new PickLineButton(this.deps, line, parsed.count))),
      ],
    }
  }
}
