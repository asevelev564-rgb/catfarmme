"""Telegram Bot for welcome messages and admin stats."""

import os
import logging
from datetime import datetime
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, MessageHandler, filters, ContextTypes, ConversationHandler

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)

ADMIN_ID = 961736109
MINI_APP_URL = os.getenv('MINI_APP_URL', 'https://your-app.com')
DB_PATH = os.getenv('DB_PATH', 'kittens.db')

CHOOSE_BROADCAST, INPUT_BROADCAST = range(2)

async def start_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Send welcome message with game link and inline keyboard."""
    keyboard = [
        [InlineKeyboardButton('🎮 Играть сейчас', web_app={'url': MINI_APP_URL})],
        [InlineKeyboardButton('📊 Мой профиль', web_app={'url': f'{MINI_APP_URL}/profile'})],
        [InlineKeyboardButton('🏠 Питомник', web_app={'url': f'{MINI_APP_URL}/kennel'})]
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)
    
    welcome_text = (
        '🐱 *Добро пожаловать в Kitten Empire!*\n\n'
        '✨ *Ты становишься владельцем крипто-фермы, где милые котики зарабатывают монеты!*\n\n'
        '🎯 *Как это работает:*\n'
        '• Покупай котиков разных пород 🐱\n'
        '• Корми их, чтобы они работали 🍖\n'
        '• Собирай доход каждый час 💰\n'
        '• Обменивай монеты на Stars ⭐\n'
        '• Покупай больше и богатей! 🚀\n\n'
        '💡 *Нажми «Играть сейчас» чтобы начать!*\n'
    )
    
    await update.message.reply_text(
        welcome_text,
        reply_markup=reply_markup,
        parse_mode='Markdown'
    )

async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Send help message."""
    help_text = (
        '📋 *Доступные команды:*\n\n'
        '• /start - Начать игру 🎮\n'
        '• /help - Помощь\n'
        '• /stats - Статистика игры 📊\n'
        '• /balance - Проверить баланс 💰\n\n'
        '🔗 *Mini App:*\n'
        'Открой Mini App для полного доступа к игре!'
    )
    
    keyboard = [
        [InlineKeyboardButton('🎮 Играть', web_app={'url': MINI_APP_URL})]
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)
    
    await update.message.reply_text(
        help_text,
        reply_markup=reply_markup,
        parse_mode='Markdown'
    )

async def stats_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Send game statistics to admin - fetches real data from database."""
    user_id = update.effective_user.id
    
    if user_id != ADMIN_ID:
        await update.message.reply_text('⛔ Доступ только для админа')
        return
    
    try:
        import sqlite3
        
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('SELECT COUNT(*) FROM users')
        total_users = cursor.fetchone()[0] or 0
        
        cursor.execute('SELECT COALESCE(SUM(coins_balance), 0) FROM users')
        total_coins = cursor.fetchone()[0] or 0
        
        cursor.execute('SELECT COALESCE(SUM(stars_balance), 0) FROM users')
        total_stars = cursor.fetchone()[0] or 0
        
        cursor.execute('SELECT COUNT(*) FROM kittens')
        total_kittens = cursor.fetchone()[0] or 0
        
        cursor.execute('SELECT COALESCE(SUM(total_earned), 0) FROM users')
        total_earned = cursor.fetchone()[0] or 0
        
        cursor.execute('SELECT COALESCE(SUM(income_per_hour), 0) FROM kittens')
        hourly_income = cursor.fetchone()[0] or 0
        
        cursor.execute('SELECT created_at FROM users ORDER BY created_at ASC LIMIT 1')
        first_user = cursor.fetchone()
        created_at = first_user[0] if first_user else 'N/A'
        
        conn.close()
        
        stats_text = (
            f'📊 *Статистика Kitten Empire*\n\n'
            f'👥 *Пользователи:* {total_users:,}\n'
            f'🐱 *Котики:* {total_kittens:,}\n'
            f'💰 *Всего Coins:* {total_coins:,.0f}\n'
            f'⭐ *Всего Stars:* {total_stars:,.0f}\n'
            f'💎 *Всего заработано:* {total_earned:,.0f}\n'
            f'📈 *Доход/час:* {hourly_income:,.0f}\n'
            f'📅 *Первый пользователь:* {created_at}\n\n'
            f'🟢 *Бэкенд:* Работает\n'
            f'🟢 *База данных:* Подключена'
        )
        
    except Exception as e:
        logger.error(f'Error fetching stats: {e}')
        stats_text = (
            '📊 *Статистика Kitten Empire*\n\n'
            '⚠️ Не удалось получить данные из БД\n'
            f'Ошибка: {str(e)}\n\n'
            '🟢 *Бэкенд:* Работает\n'
            '🔴 *База данных:* Ошибка'
        )
    
    await update.message.reply_text(stats_text, parse_mode='Markdown')

async def broadcast_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Start broadcast conversation - send message to all users."""
    user_id = update.effective_user.id
    
    if user_id != ADMIN_ID:
        await update.message.reply_text('⛔ Доступ только для админа')
        return
    
    await update.message.reply_text(
        '📢 *Рассылка сообщений*\n\n'
        'Введите сообщение для рассылки всем пользователям:',
        parse_mode='Markdown'
    )
    return CHOOSE_BROADCAST

async def broadcast_received(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Receive and process broadcast message."""
    user_id = update.effective_user.id
    
    if user_id != ADMIN_ID:
        await update.message.reply_text('⛔ Доступ только для админа')
        return ConversationHandler.END
    
    message = update.message.text
    broadcast_text = (
        '📢 *Сообщение от администратора*\n\n'
        f'{message}'
    )
    
    try:
        import sqlite3
        
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('SELECT telegram_id FROM users WHERE telegram_id IS NOT NULL')
        users = cursor.fetchall()
        conn.close()
        
        sent_count = 0
        failed_count = 0
        
        for (user_telegram_id,) in users:
            try:
                await context.bot.send_message(
                    chat_id=user_telegram_id,
                    text=broadcast_text,
                    parse_mode='Markdown'
                )
                sent_count += 1
            except Exception as e:
                logger.error(f'Failed to send to {user_telegram_id}: {e}')
                failed_count += 1
                
        await update.message.reply_text(
            f'✅ *Рассылка завершена!*\n\n'
            f'📤 Отправлено: {sent_count}\n'
            f'❌ Не удалось: {failed_count}',
            parse_mode='Markdown'
        )
        
    except Exception as e:
        logger.error(f'Broadcast error: {e}')
        await update.message.reply_text(
            f'❌ Ошибка рассылки: {str(e)}',
            parse_mode='Markdown'
        )
    
    return ConversationHandler.END

async def cancel_broadcast(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Cancel broadcast conversation."""
    await update.message.reply_text('❌ Рассылка отменена.')
    return ConversationHandler.END

async def balance_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Check user balance."""
    keyboard = [
        [InlineKeyboardButton('💰 Проверить баланс', web_app={'url': f'{MINI_APP_URL}/balance'})]
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)
    
    await update.message.reply_text(
        '💰 Проверь свой баланс в Mini App!',
        reply_markup=reply_markup
    )

async def error_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle errors gracefully."""
    logger.error(f'Update {update.update_id} caused error {context.error}')
    
    if update.message:
        await update.message.reply_text(
            '😿 Произошла ошибка. Попробуйте позже или свяжитесь с поддержкой.'
        )

def main():
    """Run the bot."""
    token = os.getenv('BOT_TOKEN')
    if not token:
        logging.error('BOT_TOKEN not found')
        return
    
    app = Application.builder().token(token).build()
    
    conv_handler = ConversationHandler(
        entry_points=[CommandHandler('broadcast', broadcast_command)],
        states={
            CHOOSE_BROADCAST: [
                MessageHandler(filters.TEXT & ~filters.COMMAND, broadcast_received)
            ],
        },
        fallbacks=[CommandHandler('cancel', cancel_broadcast)],
    )
    
    app.add_handler(CommandHandler('start', start_command))
    app.add_handler(CommandHandler('stats', stats_command))
    app.add_handler(CommandHandler('help', help_command))
    app.add_handler(CommandHandler('balance', balance_command))
    app.add_handler(conv_handler)
    
    app.add_error_handler(error_handler)
    
    logging.info('Bot started...')
    app.run_polling(allowed_updates=Update.ALL_TYPES)

if __name__ == '__main__':
    main()