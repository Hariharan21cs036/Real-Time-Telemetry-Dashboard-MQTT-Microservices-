module.exports = (sequelize, DataTypes) => {
  const TelemetryLog = sequelize.define('TelemetryLog', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    param1: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    param2: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    param3: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    param4: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    param5: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    timestamp: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  });

  return TelemetryLog;
};