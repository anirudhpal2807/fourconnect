# Database Storage Information

## 📍 Database कहाँ Save होता है?

### Docker Volume में (Default)

**Current Setup:**
- Docker volume name: `postgres_data`
- Container में path: `/var/lib/postgresql/data`
- Docker managed volume (persistent)

**Volume location check करने के लिए:**
```bash
# Volume list देखें
docker volume ls

# Volume details देखें
docker volume inspect emitrr_postgres_data

# Volume का actual path देखें
docker volume inspect emitrr_postgres_data | grep Mountpoint
```

### Windows पर:
```
\\wsl$\docker-desktop-data\data\docker\volumes\emitrr_postgres_data\_data
```
या
```
C:\ProgramData\docker\volumes\emitrr_postgres_data\_data
```

### Linux/Mac पर:
```
/var/lib/docker/volumes/emitrr_postgres_data/_data
```

## 💾 Database में क्या Save होता है?

### 1. `games` Table
- Game ID
- Player usernames और IDs
- Winner
- Game status
- Start/End timestamps
- Duration
- Moves count

### 2. `leaderboard` Table
- Username
- Wins count
- Games played count
- Last played timestamp

## 🔧 Local Directory में Save करने के लिए

अगर आप database को अपने local directory में save करना चाहते हैं, तो `docker-compose.yml` में यह change करें:

```yaml
volumes:
  - ./data/postgres:/var/lib/postgresql/data  # Local directory
  - ./backend/src/database/schema.sql:/docker-entrypoint-initdb.d/schema.sql
```

इससे database `./data/postgres` folder में save होगा।

## 📊 Database Access

### Docker Container से:
```bash
docker exec -it connect-four-db psql -U postgres -d connectfour
```

### Commands:
```sql
-- Tables देखें
\dt

-- Games देखें
SELECT * FROM games;

-- Leaderboard देखें
SELECT * FROM leaderboard ORDER BY wins DESC;

-- Exit
\q
```

## 🗑️ Database Delete करने के लिए

```bash
# Container stop करें
docker-compose down

# Volume delete करें (सारा data delete हो जाएगा)
docker volume rm emitrr_postgres_data

# या सभी volumes delete
docker-compose down -v
```

## ✅ Important Notes

1. **Data Persistence**: Docker volume में data persistent रहता है, container restart करने पर भी
2. **Backup**: Volume को backup करने के लिए `docker volume` commands use करें
3. **Migration**: Local directory में move करने के लिए volume को export/import करें

